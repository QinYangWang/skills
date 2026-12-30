---
name: setup-tomato
description: Configure which models tomato uses per role and at what reasoning budget. Writes plain Markdown model config to project .tomato/models.md or user ~/.config/tomato/models.md. Use for /setup-tomato, "configure tomato models", "tomato budget", or changing tomato's model choices.
---

# Setup tomato

Write tomato's per-role model configuration as plain Markdown (no frontmatter) to either `.tomato/models.md` in the current project or `~/.config/tomato/models.md` for the user. Never write model configuration into `AGENTS.md`, `CLAUDE.md`, or any agent-instructions file. `/setup-tomato` is slash shorthand where the host exposes skills as slash commands; natural-language requests invoke this skill just the same.

## Model value contract

Every role value is either:

- `inherit` (the default): omit `model` and `effort` on the subagent call so it uses the session model. Treat legacy `inherit-parent` or `auto` values read from an existing file as `inherit` and normalize them on write.
- An exact model identifier `<model-id>` reported as valid by the current host's subagent delegation schema/config, optionally followed by an effort preference `<model-id>@<low|medium|high|xhigh>`.

Never synthesize a model identifier by appending effort tokens, and never invent model identifiers. Never pass unsupported `model` or `effort` fields to a subagent API.

For panel roles (`arena runners`, `interrogate reviewers`), the value is a comma-separated list of model values (`inherit` allowed). Its length sets the fan-out count N. Even when every entry is `inherit`, tomato still spawns N independent candidates or reviewers on the session model with varied perspective instructions. For `arena cross-judge pool`, the value is a comma-separated list of candidate judge models in preference order (`inherit` allowed, though an `inherit` pool entry just means a fresh judge on the default model).

## Steps

### 1. Choose target file

Resolve candidate paths (expand `~` to the user's home directory):

- Project: `<project-root>/.tomato/models.md` — higher priority; applies only to this repository, overrides the user file. Check whether the repo's ignore rules already ignore `.tomato/` and mention whether the file is meant to be committed for the team or kept local (do not edit `.gitignore` without asking).
- User: `~/.config/tomato/models.md` — applies across projects for this user.

If one of them already exists, default to updating that file (project wins if both exist). Otherwise ask the user which scope to write, using the host's structured question UI when available and plain text otherwise. Confirm the chosen absolute path before writing.

### 2. Detect available models

Enumerate model identifiers valid for subagent calls in **this current host only**:

- Inspect the subagent delegation tool's input schema/config exposed to you in this session (for example an enum or description of valid values for its `model` parameter, plus whether a separate `effort` / reasoning parameter exists).
- If the host documents or configures available subagent models through its own config or CLI, cross-check against that.
- If the host's subagent API has no model parameter or lists no model identifiers, record that model selection is unsupported; every role then defaults to `inherit` (and non-`inherit` ids are only written if the user explicitly supplies exact ids valid on their host).

If you cannot detect any model identifiers, ask the user to provide exact ids they have access to, or offer to keep all roles at `inherit`. Never write a real model id you have not confirmed with the user or the host's schema/config. Also record whether the subagent API supports a separate effort parameter (`low`, `medium`, `high`, `xhigh`).

### 3. Load current state

Read the target file if it exists; otherwise, if the other scope's `models.md` exists, offer to use it as the starting point (copied into the target scope on write, never mutating the source scope). Otherwise start from the defaults in step 6.

Parse the file as plain Markdown `key: value` lines under the role labels in step 6, plus optional `# budget:` and `# defaults:` comment lines. Drop any role line whose label is not one of the nine role labels in step 6 (retired roles), and drop YAML frontmatter if an old file had one. Normalize `inherit-parent` and `auto` to `inherit`.

Read `# budget:`: take its first token (`large`, `medium`, or `small`; also accept `xhigh` as `large`, `high` as `medium`, `low` as `small`). Default to `large` when absent.

### 4. Budget, panel size, and role values

**(a) Ask for a budget.** Use the host's structured question UI when available, otherwise ask in plain text. Offer these three options and name the current budget when one was loaded:

- `large — xhigh reasoning preference` (maps to `xhigh`)
- `medium — high reasoning preference` (maps to `high`)
- `small — medium reasoning preference` (maps to `medium`)

Budget maps to preferred effort `xhigh`, `high`, `medium` respectively. Budget only affects `@effort` preferences on non-`inherit` entries; it never changes a model identifier.

**(b) Ask whether to apply budget effort mapping.** If the user has non-`inherit` model entries (or enters them in step (c)) and the host supports reasoning effort in any form, ask whether to write explicit `@<effort>` suffixes for that budget onto the non-`inherit` model entries. If yes, write `<model-id>@<budget-effort>` for each non-`inherit` entry (keeping `<model-id>` byte-for-byte identical). If no, or for any entry left as plain `<model-id>` without `@`, leave the model entry untouched. `inherit` never gets an `@effort` suffix. Also mention once if the host lacks a separate effort parameter: runtime will ignore the `@effort` suffix rather than altering the model id string.

**(c) Show the roles and confirm.** Show every role with its current value and ask whether to accept as-is or change specific roles, offering the detected model ids (each optionally with `@low`, `@medium`, `@high`, `@xhigh` where effort preferences are meaningful) plus `inherit` as options. For `arena runners` and `interrogate reviewers`, accept comma-separated lists and explain that list length sets fan-out count N, and that a list of all `inherit` values still runs N independent subagents on the session model. For `arena cross-judge pool`, accept a preference-ordered comma-separated list and explain that a cross-model judge is chosen only when a configured non-`inherit` model id differs from the candidates' model id and the host supports passing it; otherwise a fresh independent judge runs on the default/session model.

### 5. Validate

Before writing, check every role value:

- `inherit` passes. In a comma-separated list, trim whitespace around each comma-separated item and reject empty items.
- Every non-`inherit` item must match `<model-id>` or `<model-id>@<effort>` where `<effort>` is `low`, `medium`, `high`, or `xhigh`. The `<model-id>` part must never contain `@` or spaces and must not have been built by appending an effort token.
- If the host's detected model set is non-empty and model selection is supported, every `<model-id>` must be in that set. If a chosen id is not available, stop and ask the user to pick from detected ids or use `inherit`.
- Confirm `arena runners` and `interrogate reviewers` lists are non-empty.

If validation fails, report the offending line and fix it with the user rather than writing an invalid config.

### 6. Write the file

Create the parent directory (`mkdir -p` on Unix, equivalent otherwise) and overwrite the whole target file with the block below — plain Markdown, no frontmatter, no extra roles, `# defaults: 4`, one line per role in this exact order, all nine role lines present. Replace the budget comment and the role values with the confirmed choices (for comma-separated lists, join items with `, `):

```markdown
# tomato model configuration. Delete a line to fall back to inherit.
# defaults: 4
# budget: large (xhigh effort preference)
feature, refactoring: inherit
bug-fix: inherit
perf-issue: inherit
hillclimb: inherit
judgment and prose: inherit
arena runners: inherit, inherit, inherit
arena cross-judge pool: inherit
swarm workers: inherit
interrogate reviewers: inherit, inherit, inherit
```

Writing the complete canonical file with the user's chosen values makes re-runs idempotent: running this skill twice with the same answers produces byte-identical file contents. Never append duplicate role lines. Do not touch `AGENTS.md`, `CLAUDE.md`, or any other file.

### 7. Confirm

Tell the user the absolute path written, whether it is project scope (overrides user scope) or user scope, and that tomato skills read it when they run so new subagent spawns pick it up. Mention how to revert: delete a line to fall back to `inherit`, or delete the project file to fall back to the user file. Re-running this skill updates the file in place.

### 8. Offer a verification skill (optional)

Check whether the project has a way to drive the real app for proof (a `verify-*` skill in `.agents/skills/`, `~/.agents/skills/`, or the host's skill catalog, or an existing harness). If not, offer once: "Want a project-local verification skill, so agents can drive the app the way a user does and prove changes work? I can generate one with the **create-verification-skill** skill." On yes, invoke the `create-verification-skill` skill: use the host's skill-loading mechanism if it lists the skill; otherwise Read `../create-verification-skill/SKILL.md` relative to this skill's folder and follow it. On no, move on without pushing.

### 9. Offer a formal verification skill (optional)

Check whether the project already has a formal verification skill (a project skill in `.agents/skills/` or the host's skill catalog that runs a model checker, a proof, or another verifier against the code). If not, offer once: "Want a formal verification skill, so agents can prove a key property of your code holds in every case in scope, not only the cases tests reach? I can generate one with the **create-formal-verification-skill** skill." On yes, invoke the `create-formal-verification-skill` skill: use the host's skill-loading mechanism if it lists the skill; otherwise Read `../create-formal-verification-skill/SKILL.md` relative to this skill's folder and follow it. On no, move on without pushing.
