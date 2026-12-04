---
name: setup
description: Writes a repository's agent docs from the bundled templates — AGENTS.md plus docs/adr.md, docs/contributors.md, docs/lessons.md and docs/rules.md — filling every placeholder with facts taken from the repo. Use when a repo has no agent docs, a partial set, or stale ones.
---

# Setup

One run writes the five documents an agent reads before it starts: where things
are (`AGENTS.md`), which branch a change takes (`docs/contributors.md`), the
decisions (`docs/adr.md`), what already went wrong (`docs/lessons.md`), and the
checks that keep it from happening again (`docs/rules.md`). Then it stops.

## What it writes

| Template | Destination | Holds |
| --- | --- | --- |
| `templates/AGENTS.md` | `AGENTS.md` | The index: one section per document below, two hops to any file. |
| `templates/docs/adr.md` | `docs/adr.md` | What an ADR is here, the six statuses, how to add one, an empty index. |
| `templates/docs/contributors.md` | `docs/contributors.md` | Branch table, develop loop, commit shape, PR shape, when to call a skill. |
| `templates/docs/lessons.md` | `docs/lessons.md` | Fault and verification records — header row only. |
| `templates/docs/rules.md` | `docs/rules.md` | Prevention rules — trigger, action, acceptance — header row only. |

Copy each template unchanged, then replace its placeholders with this repo's
facts. An empty table is honest; do not seed rows to make a document look used.

## Read this much

This file, and one template while you write that document.

## Process

### 1. Survey

```bash
ls
git log --oneline -30
git branch -a && git tag --sort=-v:refname | head -5
ls .github/workflows .gitlab-ci.yml Makefile justfile 2>/dev/null
```

Record: stack and package manager; install/test/build/lint commands (run them);
the branch that ships; the modules and where each module's docs live; the ADRs
already present; what needs the owner; which of the five documents already exist.

**Done when** every fact is a command you ran or a file you read.

### 2. Pick the size

- No docs: write all five, each short.
- Some docs: the same five; keep what exists and fill the gaps.
- Docs of another shape: keep them where they are, point `AGENTS.md` at them,
  and write only what is missing.

### 3. Write in this order

`docs/contributors.md` → `docs/adr.md` → `docs/rules.md` → `docs/lessons.md` →
`AGENTS.md` last, so the index only points at files that exist.

### 4. Fill the placeholders

| Placeholder | Replace with |
| --- | --- |
| `<PROJECT>` | The repository name, as people say it. |
| The opening sentence in `AGENTS.md` | What this is and who uses it, in one sentence. |
| The `FILL:` block in `contributors.md` | Nothing — delete it once the branch table is real. |
| `<stable>`, `<next minor>`, `<major>` | The base branches, taken from CI, branch protection or the owner. |
| Sample table rows | This repo's entries, or delete them and leave the header. |

- Branch patterns (`fix/<slug>`, `feat/<slug>`) keep their shape: they are the
  rule, not a placeholder.
- The branch model comes from CI, branch protection or the owner. If none says,
  ask once; do not invent one.
- `docs/adr.md` ships with two sample index rows (`ADR-001-xxxx.md`,
  `ADR-002-zzzz.md`). Replace them with the decisions that exist here, or delete
  them and leave the header until the first decision is written.
- `docs/lessons.md` ships with a header row and no entries; `docs/rules.md`
  ships with one sample row. Keep that row only if it is true here.
- `contributors.md` points at `scripts/adr find <path>` and at `Governed by:`
  lines on module pages. Keep those only if this repo has them; otherwise say
  how a reader finds the decisions, or drop the sentence.
- `contributors.md` names the `review`, `adr` and `postmortem` skills. Point the
  names at skills this repo actually ships, or drop the section.
- `AGENTS.md` points and does not explain: module facts live in module docs.
  Each section links the document it names, so the Rules section points at
  `docs/rules.md`, not at `lessons.md`.
- `AGENTS.md` names `docs/code-standards.md`. Point it at wherever this repo
  keeps code standards, or delete that section if it keeps none.
- Two hops: from `AGENTS.md`, through one document, a reader reaches the file to
  change.

### 5. Validate

- Every path named in `AGENTS.md` exists; two hops to a file.
- No `FILL`, and no leftover `<PROJECT>` or `<slug>` outside a branch pattern.
- Every command written in `contributors.md` runs as written.
- `docs/adr.md` has the six statuses, and its index holds real rows or only the
  header — never `xxxx`/`zzzz`.
- Running again reports `already current` and writes nothing.

### 6. Report

What you detected, what you wrote or kept, what you deliberately skipped and why,
and which facts you could not verify.

## Rules

- No invented facts: unknown branch model, owner or command → ask, or `TODO`.
- No numbers: no budgets, no hit rates, no saved percentages.
- Idempotent: a stamp, not a diff — `<!-- setup: v1 -->` under the `AGENTS.md`
  title.
- Five documents copied from `templates/` and filled. No extra directories, no
  nightly job, no verify script, no per-project skills.
- Never invent a decision, a fault or a rule to fill a table.

## Legacy layouts

An earlier run of this skill wrote `docs/CONTRIBUTING.md`,
`docs/adr/README.md`, `docs/REVIEW.md` and `docs/POSTMORTEMS.md`. Do not delete
them. `CONTRIBUTING.md` becomes `docs/contributors.md`; `POSTMORTEMS.md` becomes
`docs/lessons.md`; `REVIEW.md` becomes `docs/rules.md`; an `adr/` directory
becomes `docs/adr.md` beside the decision files it already holds, unchanged.
A `scripts/adr` helper left by that run is not used by these five documents:
leave it in place and report it, rather than deleting it unasked. Report what
moved.

## Stop and ask

Before: reversing a decision; changing CI, release scripts, permissions, secrets
or the branch model; deleting or moving a document; an irreversible migration;
publishing, spending, contacting users or making a public claim.
