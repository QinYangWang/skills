---
name: repo-governance
description: Bootstraps a repository's agent docs — an index, a contributing guide, and empty shells for ADRs, review checks and postmortems — then hands each shell to its own skill. Use when a repo has none of these, a partial set, or stale ones.
---

# Repo Governance

One run writes what a repository needs before any work starts: where things are,
how to work, and the three empty places where experience will accumulate. Then
it stops; filling those places is each skill's job.

## What it writes

| File | Job | Who fills it later |
| --- | --- | --- |
| `AGENTS.md` | Index: what the repo is, the commands, one row per module with its docs and its ADRs, routes, what needs the owner. | This skill only. |
| `docs/CONTRIBUTING.md` | Which branch a change kind takes, how to develop, how to commit, how to open a PR. | This skill only. |
| `docs/adr/README.md` | What an ADR is here, the status vocabulary, the index, how to add one. | The **adr** skill. |
| `docs/REVIEW.md` | The checks a review runs, one row each. Starts empty. | The **postmortem** skill and the **review** skill. |
| `docs/POSTMORTEMS.md` | Header and the entry shape. Starts empty. | The **postmortem** skill. |

Empty is a valid, honest state. Do not seed rows to make the files look used.

### The shells

Copy three files, unchanged:

- `docs/adr/README.md` — copy the `adr` skill's `templates/README.md` (hub,
  statuses, index, rules). Without that skill installed, write a title, one
  paragraph, the six statuses, and an empty index table
  `| # | Decision | Status | Owner | Date |`.
- `docs/adr/_template.md` — copy the `adr` skill's `templates/ADR.md`.
- `scripts/adr` — copy the `adr` skill's `scripts/adr.mjs` and `chmod +x` (Node
  ESM, no build step). It is the one script this harness adds: it numbers ADRs and
  answers "which code does this decision govern" and "which decisions govern this
  file".
- `templates/REVIEW.md` → `docs/REVIEW.md` — the checks table, empty.
- `templates/POSTMORTEMS.md` → `docs/POSTMORTEMS.md` — the header, empty.

Empty is honest. Do not seed rows to make a file look used.

## Read this much

This file. A template only while you write that file.

## Process

### 1. Survey

```bash
ls
git log --oneline -30
git branch -a && git tag --sort=-v:refname | head -5
ls .github/workflows .gitlab-ci.yml Makefile justfile 2>/dev/null
```

Record: stack and package manager; install/test/build/lint commands (run them);
the branch that ships; the modules and where each module's docs live; what needs
the owner; which of the five files already exist.

**Done when** every fact is a command you ran or a file you read.

### 2. Pick the size

- No history: write all five, each short.
- Some history: same five; if the docs already exist, keep them and fill gaps.
- Existing docs of another shape: keep them where they are, point `AGENTS.md` at
  them, and write only what is missing.

A sixth file needs the failure mode it catches. Name it in the report.

### 3. Write in this order

`CONTRIBUTING.md` → `docs/adr/README.md` → `docs/REVIEW.md` →
`docs/POSTMORTEMS.md` → `AGENTS.md` last, so the index only points at files that
exist.

### 4. Fill facts, not ceremony

- Run every command before writing it. A command that fails stays out, or is
  written as a known red with the failure.
- The branch model comes from CI, branch protection or the owner. If none says,
  ask once; do not invent one.
- `AGENTS.md` points and does not explain: module facts live in module docs.
- Two hops: from `AGENTS.md`, through one module's docs, a reader reaches the
  file to change.

### 5. Validate

- Every path named in `AGENTS.md` exists; two hops to a file.
- No `FILL` and no unfilled `<PROJECT>`/`<module>`/`<command>`; branch patterns
  like `fix/<slug>` keep their shape.
- Commands run as written, and the three shells are empty.
- Running again reports `already current` and writes nothing.

### 6. Report

What you detected, what you wrote or kept, what you deliberately skipped and why,
and which facts you could not verify.

## Rules

- No invented facts: unknown branch model, owner or command → ask, or `TODO`.
- No numbers: no budgets, no hit rates, no saved percentages.
- Idempotent: a stamp, not a diff — `<!-- repo-governance: v3 -->` under the title.
- Do not write what the other three skills own. If a repo already has ADRs,
  postmortems or review checks, keep them and point at them.
- Five documents, plus `docs/adr/_template.md` and `scripts/adr`. No nightly job,
  no verify script, no per-project skills.

## Legacy layouts

An earlier draft wrote `docs/subsystems/`, `docs/code-standards.md`, `LESSONS.md`,
`docs/DECISIONS.md`, `scripts/verify.sh` or project skills. Do not delete them.
Subsystem pages are module docs; `code-standards.md` becomes review checks;
`DECISIONS.md` becomes `docs/adr/`; `LESSONS.md` becomes `docs/POSTMORTEMS.md`.
Report what moved.

## Stop and ask

Before: reversing a decision; changing CI, release scripts, permissions, secrets
or the branch model; deleting or moving a document; an irreversible migration;
publishing, spending, contacting users or making a public claim.
