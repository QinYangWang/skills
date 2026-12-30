---
name: create-skill
description: >-
  Author portable Agent Skills (a folder with SKILL.md plus optional
  references/, scripts/, and assets/) with YAML-safe frontmatter and validated
  relative links. Use when creating a new skill or restructuring an existing one.
---

# Create a portable Agent Skill

Create skills that any agent host can load from a folder on disk. A skill is a directory containing `SKILL.md` and optional supporting files.

Where to place it (or wherever the host's documented skill directory points):
- Project skill: `.agents/skills/<skill-name>/SKILL.md`
- User skill: `~/.agents/skills/<skill-name>/SKILL.md`

## 1. Pick the name and folder

- Folder name must equal frontmatter `name`.
- Pattern: lowercase letters and digits joined by single hyphens, `^[a-z0-9]+(?:-[a-z0-9]+)*$`, at most 64 characters. Example: `release-checklist`, `verify-payments`.
- Choose a specific name for a specific capability, not a catch-all ("code" or "helper" are too broad).

## 2. Write frontmatter

`SKILL.md` starts at byte 0 with a line containing only `---`, followed by YAML keys, and ends the block with another line containing only `---`.

Required keys only:
- `name`: the folder name.
- `description`: concise, trigger-oriented sentence(s) saying **what it does** and **when to use it** (include trigger phrases and user situations). Keep `description` as one safe YAML scalar:
  - Use `description: >-` with indented continuation lines when the text wraps or contains punctuation, or quote with double quotes.
  - Avoid unquoted `: ` (colon-space) or ` #` inside a plain scalar — YAML treats them as structure or comments and breaks or truncates the value. Never start a plain scalar with special characters like `[`, `{`, `*`, `&`, `!`, `>`, `|`, or quotes.
  - Example:
    ```yaml
    ---
    name: release-checklist
    description: >-
      Checks changelog, version bump, and CI status before cutting a release.
      Use when preparing a release or tagging a version.
    ---
    ```

No host-specific frontmatter is required or expected. Omit `disable-model-invocation` so other skills and host skill tools can load the skill; reserve it only for a purely manual entry skill when the user explicitly asks. Never add UI-styling, glob-activation (`paths`/`globs`), or always-apply metadata from a single editor.

## 3. Write the body for progressive disclosure

Keep `SKILL.md` short, operational, and focused on decisions the agent must make every run. Move bulk detail to supporting files and link to them with relative paths:

- `references/` — longer guides, schemas, examples, checklists the agent reads only when needed. Link from `SKILL.md` using a relative Markdown link with target `references/api.md`.
- `scripts/` — deterministic executable helpers (dependency-free scripts preferred). Give exact run commands such as `node scripts/check.mjs <target>`, and actually run them once to verify.
- `assets/` — templates, starter HTML/CSS, sample configs used to produce outputs.

Every relative Markdown link in every `.md` file under the skill directory must resolve on disk to an existing file or directory (pure `#anchor` links and external URLs are fine). Use relative paths (`references/foo.md`, `../other-skill/SKILL.md`), never absolute machine paths or vendor plugin-cache paths.

## 4. Write portable instructions

- Write in clear English imperatives.
- Route to other skills by name: use the host's skill mechanism if listed, otherwise Read the sibling `SKILL.md` via a relative path like `../other-skill/SKILL.md` (or an absolute path passed to a subagent). Mention `/name` only as optional slash shorthand on hosts that expose skills as slash commands.
- Express tools as capabilities, not one host's tool names or parameter schemas: host file/shell tools, host delegation tool (general-purpose worker if types are distinguished; sequential fallback when subagents are unavailable), host task-list/todo tool (Markdown checklist fallback), host structured question UI (plain-text fallback), and model selection only when supported (`inherit` or omitting `model` otherwise).
- Discover skills in `.agents/skills/` and `~/.agents/skills/` (plus host skill catalogs/configured skill dirs), and durable repo rules in code/types/lints/tests/`AGENTS.md`. Session history comes from current context, host history tools, or user-supplied exports — never a hardcoded vendor transcript directory.

## 5. Validate before handing over

Run the bundled dependency-free validator (Node 20+):

```sh
node <path-to-create-skill-dir>/scripts/validate-skill.mjs <path-to-skill-dir>
```

For a skill in the same repo, `<path-to-create-skill-dir>` is this skill's own folder. The validator checks:
- directory name equals frontmatter `name` and matches the name pattern and length limit;
- `---` frontmatter delimiters and non-empty `name` and `description`;
- basic YAML scalar sanity (handles single/double quotes and `>-` / `>` / `|` blocks, rejects unsafe unquoted `: ` or ` #`);
- every relative Markdown link in all `.md` files under the skill directory resolves on disk.

Fix every reported error and re-run until it exits 0. Then exercise the skill's main path once with a real task (and run any scripts in `scripts/`).
