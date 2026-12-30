#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

function parseScalar(value, allLines, startIndex, key) {
  const errors = [];
  const trimmed = value.trim();
  if (!trimmed) return { value: '', endIndex: startIndex, errors: [`empty value for '${key}'`] };

  if (/^>[+-]?$/.test(trimmed) || /^[|][+-]?$/.test(trimmed)) {
    const blockLines = [];
    let i = startIndex + 1;
    while (i < allLines.length) {
      const line = allLines[i];
      if (line.trim() === '') {
        blockLines.push('');
        i++;
        continue;
      }
      if (!line.startsWith(' ') && !line.startsWith('\t')) break;
      if (line.startsWith('\t')) {
        errors.push(`tab indentation in frontmatter block scalar for '${key}'`);
      }
      blockLines.push(line.replace(/^ {1,4}/, '').trim());
      i++;
    }
    while (blockLines.length && blockLines[blockLines.length - 1] === '') blockLines.pop();
    const joined = trimmed.startsWith('>') ? blockLines.join(' ').replace(/\s+/g, ' ').trim() : blockLines.join('\n').trim();
    if (!joined) errors.push(`empty block scalar for '${key}'`);
    return { value: joined, endIndex: i - 1, errors };
  }

  if (trimmed.startsWith('"')) {
    if (trimmed.length < 2 || !trimmed.endsWith('"') || /(^|[^\\])\\$/.test(trimmed.slice(1))) {
      errors.push(`unclosed double-quoted scalar for '${key}'`);
      return { value: trimmed, endIndex: startIndex, errors };
    }
    const inner = trimmed.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, '\\');
    return { value: inner, endIndex: startIndex, errors };
  }

  if (trimmed.startsWith("'")) {
    if (trimmed.length < 2 || !trimmed.endsWith("'")) {
      errors.push(`unclosed single-quoted scalar for '${key}'`);
      return { value: trimmed, endIndex: startIndex, errors };
    }
    return { value: trimmed.slice(1, -1).replace(/''/g, "'"), endIndex: startIndex, errors };
  }

  if (/^[\[\]{}&*!|>%@`#]/.test(trimmed) || trimmed.startsWith('- ') || trimmed.includes(': ') || trimmed.includes(' #')) {
    errors.push(`unsafe unquoted YAML plain scalar for '${key}' (quote it or use >-): contains special syntax, ': ', or ' #'`);
  }

  let next = startIndex + 1;
  if (next < allLines.length && allLines[next].trim() !== '' && /^[ \t]+\S/.test(allLines[next])) {
    errors.push(`unexpected multi-line continuation under plain scalar '${key}'; quote or use >- block`);
    while (next < allLines.length && allLines[next].trim() !== '' && /^[ \t]+\S/.test(allLines[next])) next++;
  }

  return { value: trimmed, endIndex: next - 1, errors };
}

function parseFrontmatter(content) {
  const text = content.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  const lines = text.split('\n');
  if (lines[0] !== '---') {
    return { errors: ['SKILL.md must start with YAML frontmatter delimiter --- on line 1'] };
  }
  let closeIdx = -1;
  for (let i = 1; i < lines.length; i++) {
    if (lines[i] === '---') { closeIdx = i; break; }
  }
  if (closeIdx === -1) {
    return { errors: ['frontmatter is missing closing --- delimiter line'] };
  }

  const frontLines = lines.slice(1, closeIdx);
  const data = {};
  const seen = new Set();
  const errors = [];
  const keys = [];

  for (let i = 0; i < frontLines.length; i++) {
    const line = frontLines[i];
    if (line.trim() === '' || line.trim().startsWith('#')) continue;
    if (line.startsWith(' ') || line.startsWith('\t')) {
      errors.push(`unexpected indented line in frontmatter: ${line.trim().slice(0, 60)}`);
      continue;
    }
    const m = line.match(/^([A-Za-z0-9_-]+):(?:\s+(.*))?\s*$/);
    if (!m) {
      errors.push(`malformed frontmatter line: ${line.slice(0, 60)}`);
      continue;
    }
    const key = m[1];
    if (seen.has(key)) errors.push(`duplicate frontmatter key '${key}'`);
    seen.add(key);
    keys.push(key);
    const rawVal = m[2] === undefined ? '' : m[2];
    const parsed = parseScalar(rawVal, frontLines, i, key);
    data[key] = parsed.value;
    for (const e of parsed.errors) errors.push(e);
    i = parsed.endIndex;
  }

  return { data, errors, keys };
}

function collectMarkdownFiles(dir, root = dir) {
  const out = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name === 'node_modules' || entry.name === '.git') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...collectMarkdownFiles(full, root));
    else if (entry.isFile() && entry.name.toLowerCase().endsWith('.md')) out.push(full);
  }
  return out.sort();
}

function stripFencedBlocksAndComments(text) {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const kept = [];
  let fenceChar = null;
  let fenceLen = 0;
  for (const line of lines) {
    const m = line.match(/^ {0,3}(`{3,}|~{3,})/);
    if (m) {
      const ch = m[1][0];
      if (!fenceChar) { fenceChar = ch; fenceLen = m[1].length; continue; }
      if (ch === fenceChar && m[1].length >= fenceLen) { fenceChar = null; continue; }
    }
    if (!fenceChar) kept.push(line);
  }
  return kept.join('\n').replace(/<!--[\s\S]*?-->/g, '');
}

function checkLinksInFile(filePath, errors) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const clean = stripFencedBlocksAndComments(raw);
  const linkRe = /!?\[[^\]]*\]\(([^)\n]+)\)/g;
  let m;
  let count = 0;
  while ((m = linkRe.exec(clean)) !== null) {
    let inner = m[1].trim();
    if (!inner) continue;
    let target;
    if (inner.startsWith('<')) {
      const close = inner.indexOf('>');
      target = close === -1 ? inner.slice(1) : inner.slice(1, close);
    } else {
      target = inner.split(/\s+/)[0];
    }
    if (!target || target.startsWith('#') || target.startsWith('//')) continue;
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(target)) continue;

    const hashOrQuery = target.search(/[#?]/);
    if (hashOrQuery !== -1) target = target.slice(0, hashOrQuery);
    if (!target) continue;

    try { target = decodeURIComponent(target); } catch {}

    const resolved = path.resolve(path.dirname(filePath), target);
    count++;
    if (!fs.existsSync(resolved)) {
      errors.push(`broken relative link in ${path.relative(process.cwd(), filePath)} -> ${m[1].trim()} (resolved to missing ${resolved})`);
    }
  }
  return count;
}

export function validateSkill(skillDir) {
  const errors = [];
  const resolvedDir = path.resolve(skillDir);
  const dirName = path.basename(resolvedDir);
  const skillFile = path.join(resolvedDir, 'SKILL.md');

  if (!fs.existsSync(resolvedDir) || !fs.statSync(resolvedDir).isDirectory()) {
    return { ok: false, errors: [`skill directory does not exist: ${skillDir}`], name: null };
  }
  if (!fs.existsSync(skillFile) || !fs.statSync(skillFile).isFile()) {
    return { ok: false, errors: [`missing SKILL.md in ${skillDir}`], name: null };
  }

  const parsed = parseFrontmatter(fs.readFileSync(skillFile, 'utf8'));
  errors.push(...parsed.errors);
  const name = parsed.data ? parsed.data.name : undefined;
  const description = parsed.data ? parsed.data.description : undefined;

  if (!name) errors.push("missing required frontmatter field 'name'");
  if (!description) errors.push("missing required frontmatter field 'description'");

  if (name) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)) {
      errors.push(`'name' must be lowercase hyphenated matching ^[a-z0-9]+(?:-[a-z0-9]+)*$, got '${name}'`);
    }
    if (name.length > 64) errors.push(`'name' exceeds 64 characters (${name.length})`);
    if (name !== dirName) errors.push(`frontmatter name '${name}' does not match directory name '${dirName}'`);
  }

  if (parsed.data) {
    for (const badKey of ['alwaysApply', 'is_background', 'icon', 'color', 'paths', 'globs']) {
      if (badKey in parsed.data) errors.push(`host-specific frontmatter field '${badKey}' is not portable`);
    }
  }

  let mdCount = 0;
  let linkCount = 0;
  try {
    const mdFiles = collectMarkdownFiles(resolvedDir);
    mdCount = mdFiles.length;
    for (const f of mdFiles) linkCount += checkLinksInFile(f, errors);
  } catch (e) {
    errors.push(`failed to scan markdown files: ${e.message}`);
  }

  return { ok: errors.length === 0, errors, name: name || dirName, mdCount, linkCount };
}

function main() {
  const target = process.argv[2];
  if (!target || target === '--help' || target === '-h') {
    console.log('Usage: node validate-skill.mjs <skill-dir>\nChecks folder/name match, frontmatter delimiters and scalars, and relative Markdown links in all .md files.');
    process.exit(target ? 0 : 1);
  }
  const result = validateSkill(target);
  if (!result.ok) {
    console.error(`FAIL: ${target} (${result.errors.length} error(s))`);
    for (const err of result.errors) console.error(`  - ${err}`);
    process.exit(1);
  }
  console.log(`OK: ${result.name} (${result.mdCount} markdown file(s), ${result.linkCount} relative link(s) checked)`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
