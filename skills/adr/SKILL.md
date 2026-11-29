---
name: adr
description: "Record a choice that changes how the code is written, as a one-page ADR: context, options, decision, what it forbids, who decided, when. Invoked by the user, never on your own: run it when they ask to record a decision, or when a settled choice will be argued about again. No owner, no ADR; not a decision yet, no ADR. Also finds the code an ADR governs."
disable-model-invocation: true
---

# ADR

**This is an explicit skill.** You do not create ADRs while doing other work. The
user invokes it, or asks for one. If you notice a decision being made, say so and
offer; do not write the file.

One decision, one page, written once, so the next agent does not re-litigate it.
Frameworks: Nygard's four parts, MADR's options table, the Y-statement summary,
and the lifecycle in AWS Prescriptive Guidance.

Shapes live in [`templates/`](templates/): `README.md` is the hub a project
copies (statuses, transitions, index, rules), `ADR.md` is the blank template, and
two worked examples — one live, one superseded — show the shape.

## First: is it an ADR yet?

Before writing anything, answer three questions about the decision in front of you.
If any answer is "no", do not create a file — say what is missing and what to do
instead.

1. **Will it be argued about again?** A choice nobody would re-open is a fact, not
   a decision. Two plausible options existed, or someone will ask "why is it like
   this?" in six months.
2. **Is it decided?** "We are leaning toward X" is not an ADR. If the options are
   still open, the record is a note in the issue; come back when someone decides.
3. **Has it been tried?** A decision that has not run once is a plan. Record it
   after the first implementation, or when it starts constraining other work —
   whichever comes first.
4. **Is there an owner?** The person who decided, by name or role. No owner: do not
   write. Ask who decides, and leave the choice open in your reply.

Anyone on the project may write one; the owner is the decider, not the author.

**Not yet — do this instead**

| Situation | Instead of an ADR |
| --- | --- |
| One viable option, no disagreement | A line in the PR description: why this and not the obvious alternative. |
| Reversible in one commit | Nothing. The commit message carries it. |
| A rule a linter, type or test enforces | The check. Prose would only repeat it. |
| A bug fix, a rename, a dependency bump | The commit. |
| A plan, not a decision | The issue or design note; ADR when it is settled and constraining. |

If the choice later gets a second option, a second consumer, or a reversal, that
is the moment it becomes an ADR — say so then.

## The file and the index

`docs/adr/ADR-NNNN-slug.md` — next free number, zero-padded, never reused. The
prefix keeps the file identifiable when it is linked or moved, and the number
matches the `ADR-NNNN` comment in code.

`docs/adr/README.md` is the hub a human opens: what an ADR is, the statuses, one
row per ADR. Add the row in the same commit, and keep it in step with the file.

## Lifecycle

`proposed` → `accepted` → `in progress`, and `rejected`, `deprecated` or
`superseded by ADR-XXXX`. An accepted ADR is immutable: a change of mind writes a
new one, and the old one's status points at it. Statuses, transitions, review
cadence and what does not get an ADR are in the hub:
[`templates/README.md`](templates/README.md) — a project copies that file to
`docs/adr/README.md`.

## Fill it from evidence

- **Requirements**: quote the measurable requirement the decision serves —
  latency, availability, cost ceiling, compliance. A decision with no requirement
  behind it is a preference.
- **Evidence**: the benchmark, incident, ticket or measurement it rests on. Cite
  it; do not summarise it into an impression.
- **Options**: list the real alternatives with pros, cons, and why each lost. One
  option is not a decision. This is the part readers use most (MADR's argument).
- **Patterns before invention**: when a known pattern or practice covers the
  problem, name it rather than re-deriving it — see *Design references* below.
- **Consequences**: both the cost accepted on purpose and what still violates the
  decision. An ADR does not fix old code by existing.

## Say where it applies

- `Applies to` globs: the files this decision governs. Be honest — a process
  decision (review cadence, who may release) governs **no** file, and says so by
  leaving the field empty. Not every ADR maps to code.
- `Implementation and enforcement`: the paths that carry it, and what enforces it —
  a lint rule, a type, a test, or "a judgment call".
- Name the ADR on the module page it governs, one line. That page is what an agent
  reads before editing; the ADR is reached from there, not by guessing.

## Tools

`scripts/adr.mjs` (Node ESM, no build step) creates an ADR and reads the scope it
declares. Copy it to the project's `scripts/adr` and `chmod +x`, with the template
at `docs/adr/_template.md`.

```bash
scripts/adr new "<the decision>"                 # next number, from _template.md
scripts/adr new -s ADR-0007 "<the decision>"     # also supersedes ADR-0007
scripts/adr list                                 # current ADRs only; --all adds retired
scripts/adr find ADR-0007                        # the files it declares
scripts/adr find src/auth/cookie.go              # the ADRs that declare the file
```

`find` reads `Applies to` and nothing else. It is deliberately not a grep over
code: many decisions never appear in a file, and a grep that finds nothing would
read as "no decision applies" when the truth is "this one is not about files".
An ADR with no globs answers `no code scope declared`.

## Add the check

One row in `docs/REVIEW.md` per ADR, citing `← ADR-0007`. If a lint, type or test
can enforce it, add that and say so; the row then points at the tool. An ADR with
no check is a wish.

## What not to do

- Do not decide for the user: the choice, the decider and the date are theirs.
- Do not edit an accepted ADR, and do not renumber to fill a gap.
- Do not write an ADR for code that already exists and is not contested.
- Do not convert an existing decision log into this shape. A consistently
  different format beats a half-migrated one.
- Do not restate `CONTRIBUTING.md`; link to it.

**Reply**: either "not an ADR yet" with the question that failed and what to do
instead, or the number and title, the decider and date, the one-sentence decision,
the review row added, and anything still unproven — including a requirement you
could not measure.
