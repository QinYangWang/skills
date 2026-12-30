---
name: automate-me
description: "Use for \"automate me\", \"create/update/refresh my -mode skill\", \"turn/capture my preferences or working style into a skill\", or wanting agents to follow how the user works. Drafts or revises a personal -mode skill via the bundled create-skill skill and unslop, optionally pulling fresh evidence from available session history."
---

# Automate me

A guided flow for turning the user's working conventions into a skill agents will follow. The output is one `-mode` skill tailored to them (e.g. `jay-mode`, `priya-mode`).

This skill orchestrates three others: an inline evidence-mining pass (see step 1), the bundled [`create-skill`](../create-skill/SKILL.md) skill (authoring and validation), and the bundled [`unslop`](../unslop/SKILL.md) skill (prose discipline). Load each via your host's skill-loading mechanism if listed, or Read its `SKILL.md` at the linked relative path directly and follow it. This skill sequences them; it doesn't replace them.

Use the host's structured question UI for user prompts when available; otherwise ask in plain text. Never assume a specific question tool name or parameter schema.

## Flow

### 0. Check for an existing skill

Look for `*-mode/SKILL.md` under `.agents/skills/` (including nested category folders like `.agents/skills/<handle>/<handle>-mode/SKILL.md`) and `~/.agents/skills/`, plus the host's skill catalog and host-configured skill directories, matching the user's handle. Never look in plugin caches or host-specific plugin skill directories. If one exists, confirm intent with the host's question UI (or plain text) unless they already said "update my skill" or similar:

- Update the existing skill (default for repeat runs)
- Start fresh (rare, ask why before doing it)

Update mode changes the rest of the flow:
- Step 1 looks for evidence since the skill was last edited (`git log -1 --format=%cI -- <path>` for committed files, or the file's mtime for uncommitted ones).
- Step 2 asks what's changed or missing, not what to capture from zero.
- Step 4 edits the existing file in place. Preserve sections the user hasn't contradicted. Revise ones with new evidence. Add new sections only for genuinely new rules.

### 1. Mine available history and the shared record

Collect evidence in order of availability, scoped strictly to THIS workspace and the active user:

1. Current conversation context and host-exposed session-history tools/APIs for this workspace.
2. Transcript files/exports supplied by the user (JSONL, Markdown, etc.) or session files in host-configured session storage for this workspace. Discover that location from host config/docs or ask the user if unknown. Use only that workspace's scope — never glob across all users' or all projects' session directories, which would read unrelated private chats.
3. Shared records: `git log` and branches, PR descriptions and review comments via `gh` or the forge CLI (how the user writes reviews, approves PRs, and structures commits is strong evidence of process conventions), ADRs, decision logs, and docs.

If chat/session transcripts are unavailable, explicitly note to the user that mining used the shared record (git/PR history, docs) and their answers instead of session transcripts.

When there is a large session corpus to read, delegate slices (e.g. last 2–4 weeks split into 3 time slices) to parallel subagents via the host's delegation tool (a general-purpose worker if the host distinguishes types), passing each the exact workspace-scoped paths or tool names. If subagents are unavailable, mine the slices sequentially in this context. For model choice, follow `.tomato/models.md` / `~/.config/tomato/models.md` when present (`inherit` means omit `model`) and only pass `model` when the host subagent API supports it. Each slice miner looks for the signals below and returns a short structured list of patterns with evidence pointers. Default signals worth hunting:

- Response preferences (length, tone, format, "dumb it down" corrections)
- Delegation habits (subagents, models, specialized workflows, parallelism)
- Verification posture (what "done" means, unit tests vs live repro, reviewers)
- Code and prose discipline (style, principles cited, lint/format tools)
- Process conventions (worktrees, commits, PRs, review/merge tooling)
- Meta preferences (fixing skills mid-task, proposing new ones)

Cross-check across slices (and against shared-record signals) before elevating a pattern. Patterns seen in 2+ slices or independent sources are high-confidence. Lone signals are weak and usually get dropped.

### 2. Ask the user directly

Mining misses intent that hasn't come up yet. Ask the user directly — with the host's structured question UI when available (multi-select options for category questions), otherwise with a short plain-text numbered question list they can answer in one reply.

Shape: one or two rounds with 4–6 options each for category questions. Start broad ("Which areas matter most?"), then follow up on selected areas with specific options. End with one free-form question to catch anything the options missed.

Don't dump 20 questions.

### 3. Cluster findings

Group the combined signals into sections. Common ones (use only what applies):

- **Response style**: length, tone, format.
- **Autonomy**: how much to do without asking, tool and external-service use.
- **Understand first**: which skills to reach for when scoping or investigating a change.
- **Subagents**: when to delegate, parallelism, model-to-task, specialized workflows.
- **Prose / code discipline**: principles, lint tools, style guides.
- **Review and verify**: repro posture, verification skills, live-testing tools.
- **Process**: git worktrees, commits, PRs, review/merge tooling.
- **Skills**: skill-authoring habits, fix-the-skill-first, proposing new skills.

The [`tomato-mode`](../tomato-mode/SKILL.md) skill shows the shape of a mode skill. Read it for granularity, not content. Don't copy its rules.

### 4. Draft the skill

Use the bundled [`create-skill`](../create-skill/SKILL.md) skill to author the skill. Placement:

- Preserve an existing mode skill's location when updating. For a new mode, use `.agents/skills/<handle>-mode/SKILL.md` in the project (or `.agents/skills/<handle>/<handle>-mode/SKILL.md` when the repo already groups that handle's skills in a personal category directory). Use `~/.agents/skills/<handle>-mode/SKILL.md` (or the host's user skill directory) if the user prefers a personal skill available across projects. Never write into a skill cache or another host's plugin directory.
- Directory name and frontmatter `name`: `<handle>-mode`, lowercase hyphenated (`^[a-z0-9]+(?:-[a-z0-9]+)*$`), at most 64 characters. Handle dots/spaces in handles by normalizing them to hyphens.
- Frontmatter `description`: trigger on their handle + `<handle>-mode` skill name + phrases like "work in their style" / "work like <handle>", and mention optional `/<handle>-mode` slash shorthand on hosts with slash skills — not generic keywords like "write code" or "review PR".
- Frontmatter formatting: follow `create-skill`'s YAML rules. Keep `description` as one YAML scalar (quote it or use `description: >-` with indented continuation lines when punctuation or wrapping requires it). `name` and `description` are the only required fields; no host-specific frontmatter.
- Omit `disable-model-invocation` so both the user and other skills (or hosts' skill tools) can load the mode. Reserve it only for a purely manual entry skill on a host the user explicitly configured.

### 5. Iterate on prose

Apply the [`unslop`](../unslop/SKILL.md) skill and `create-skill`'s writing guidelines to every line. Run `node <create-skill-dir>/scripts/validate-skill.mjs <skill-dir>` (using the path to `create-skill` relative to this folder: `../create-skill/scripts/validate-skill.mjs`) and fix every reported error.

Show the draft to the user and take feedback. Expect multiple iterations. Cut ruthlessly. A mode skill is not a manual.

### 6. Land it

Work in a worktree off main (or the repo's default branch). With the user's agreement, commit and open a PR using `gh` or the repo's forge CLI. Never push to main directly or push without permission.

## Guardrails

- **Don't overfit to one conversation.** A preference stated once and contradicted another time is noise. Require multiple instances before codifying it.
- **Don't be clever.** Restating other skills' contents, inventing metaphors, or writing "poetic" prose for an agent reader is cost without benefit. Keep it operational.
- **Reference, don't inline.** Other skills the user relies on should appear as relative path references, not pasted excerpts. Same for any principle docs they maintain elsewhere.
- **Keep sections minimal.** Only add a section if the user has a specific, non-default rule there. "Communicate clearly" is not a section. "Short paragraphs. Tables when comparing options. Bullets only when items are genuinely parallel." is.
- **Name conventions generic.** Use "the user" or "the human" in imperatives, not the author's first name.
- **Don't force symmetry.** If a user has no process rules worth writing down, skip the Process section entirely.

## Evaluation

A `-mode` skill is subjective output. A test/iterate benchmark loop isn't useful for subjective style. Vibe-check with the user: does it read like them? Did it miss anything? Then ship.

Run a description-optimization loop only if the skill's trigger accuracy turns out to be a problem in practice on that host.

## When not to use

- User wants a task-specific skill (not working conventions): use `create-skill` alone, no mining required.
- User wants to capture one narrow workflow (e.g. "how I write commit messages"). That's a regular skill, not a mode skill.
