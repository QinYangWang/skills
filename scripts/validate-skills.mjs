#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const skillsDir = path.join(root, "skills");
const validator = path.join(skillsDir, "create-skill", "scripts", "validate-skill.mjs");

const forbiddenFrontmatter = [
  [/^(?:alwaysApply|paths|globs)\s*:/m, "host-specific glob/alwaysApply frontmatter"],
  [/^disable-model-invocation\s*:/m, "disable-model-invocation blocks cross-skill loading"],
];

const forbiddenPatterns = [
  [/\.cursor\b|~\/\.cursor/, ".cursor path"],
  [/\.mdc\b/, ".mdc rule"],
  [/\bgeneralPurpose\b/, "generalPurpose subagent type"],
  [/\bsubagent_type\s*:/, "subagent_type parameter"],
  [/\bAskQuestion\b/, "AskQuestion tool"],
  [/`Task`|\bTask (?:tool|subagent|call)/, "Task tool"],
  [/environment:\s*["'`]?(?:cloud|local)|cloud_base_branch|file_attachments/, "Cursor subagent environment fields"],
  [/tomato-models\.mdc|claude-opus-\d|claude-fable-\d|gemini-4-neon/, "Cursor model rule or slug"],
  [/CURSOR_AUTOMATION_ID|api2\.cursor\.sh|\bupdate_state\b|\bSendToUser\b/, "Cursor API"],
  [/bugbot/i, "Bugbot dependency"],
  [/@cursor-skill|cursor-team-kit|cursor\.com|github\.com\/cursor/i, "Cursor-specific reference"],
];

const textExtensions = new Set([
  ".md", ".ts", ".js", ".mjs", ".cjs", ".sh", ".py", ".json", ".yaml", ".yml",
]);

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".git") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

function checkMarkdownLinks(mdFile, errors) {
  const text = fs.readFileSync(mdFile, "utf8");
  const re = /\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  for (const match of text.matchAll(re)) {
    const href = match[1];
    if (/^(?:[a-z][a-z0-9+.-]*:|#|\/\/)/i.test(href)) continue;
    const target = href.replace(/#.*$/, "");
    if (!target) continue;
    const resolved = path.resolve(path.dirname(mdFile), decodeURIComponent(target));
    if (!fs.existsSync(resolved)) {
      errors.push(`${path.relative(root, mdFile)} links to missing target ${href}`);
    }
  }
}

const entries = fs.readdirSync(skillsDir, { withFileTypes: true });
const skillDirs = [];
const errors = [];

for (const entry of entries) {
  if (!entry.isDirectory()) {
    errors.push(`unexpected file directly in skills/: ${entry.name}`);
    continue;
  }
  const dir = path.join(skillsDir, entry.name);
  if (!fs.existsSync(path.join(dir, "SKILL.md"))) {
    errors.push(`skills/${entry.name} has no SKILL.md`);
    continue;
  }
  skillDirs.push(dir);
}

skillDirs.sort();
for (const dir of skillDirs) {
  const result = spawnSync(process.execPath, [validator, dir], { encoding: "utf8" });
  if (result.status !== 0) {
    errors.push((result.stdout + result.stderr).trim());
  }

  for (const file of walk(dir)) {
    const ext = path.extname(file).toLowerCase();
    if (!textExtensions.has(ext)) continue;
    const content = fs.readFileSync(file, "utf8");
    for (const [pattern, label] of forbiddenPatterns) {
      if (pattern.test(content)) {
        const line = content.split(/\r?\n/).findIndex((l) => pattern.test(l)) + 1;
        errors.push(`${path.relative(root, file)}:${line}: ${label}`);
      }
    }
    if (path.basename(file) === "SKILL.md") {
      const frontmatter = content.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? "";
      for (const [pattern, label] of forbiddenFrontmatter) {
        if (pattern.test(frontmatter)) {
          errors.push(`${path.relative(root, file)}: ${label}`);
        }
      }
    }
    if (ext === ".md") checkMarkdownLinks(file, errors);
  }
}

for (const name of ["README.md", "README.zh-CN.md"]) {
  const readme = path.join(root, name);
  if (fs.existsSync(readme)) checkMarkdownLinks(readme, errors);
}
const docsDir = path.join(root, "docs");
if (fs.existsSync(docsDir)) {
  for (const file of walk(docsDir)) {
    if (file.endsWith(".md")) checkMarkdownLinks(file, errors);
  }
}

if (errors.length > 0) {
  console.error(`FAIL: ${errors.length} skill validation problem(s)`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

console.log(`OK: ${skillDirs.length} skills validated (frontmatter, portability, links)`);
