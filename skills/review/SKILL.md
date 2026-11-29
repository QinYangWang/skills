---
name: review
description: "Two reviews. Code review: check a change against the repo's ADRs, recorded checks and lint. Period review: read a range of commits, find the mistakes that were fixed more than once, and decide whether each becomes a postmortem, an ADR or a mechanical check. Use before merging, or when asked to review a period."
---

# Review

Two reviews, one question each: does this change follow what we settled, and does
this period show a mistake we keep making.

## Mode 1 — Code review

Read the rules, not the repo.

1. **Collect the rules that apply.** `scripts/adr find <path>` (the ADRs that
   declare it) and the ADRs named on its module page — some decisions govern no
   file at all; every row in `docs/REVIEW.md`; the lint and test commands from
   `docs/CONTRIBUTING.md`.
2. **Run what can run.** Lint, tests, and any check row that names a command.
   Record the command and its output.
3. **Judge what cannot run.** Each ADR's `Consequences — what it forbids` line
   against the diff, and the paths its `Applies to` globs name even when the diff
   did not touch them.
4. **Report findings.** For each: the rule (`ADR-0007`, `P-0003`, a lint rule, a
   check row), what the code does, why that breaks the rule, and the evidence —
   a command with its output, or `file:line`.
5. **Do not fix and do not approve.** Output four lists: must fix, should fix,
   unproven, and pass. "No findings" is a valid result.

A finding you did not run is a guess: put it under unproven with what would settle
it. Do not review from the PR description; read the diff.

## Mode 2 — Period review

The range is what the user names, otherwise the commits since the last period
review, otherwise the last seven days.

```bash
git log --oneline <range>
git log --format='%H %s' <range>
```

1. **Group** the commits by module and by symptom.
2. **Find repeats.** The same behavior fixed twice; a revert; a hotfix within
   days of a release; a "fix the fix"; the same test touched by two fixes; a
   report reopened.
3. **Give each class one outcome**, not a summary:
   - the **postmortem** skill, when a rule plus a check would catch it;
   - the **adr** skill, when the real problem is an unsettled choice;
   - a **mechanical fix** (lint, type, architecture) when it can be made
     impossible instead of remembered.
4. **Count what happened**: occurrences, days, commits. No percentages, no
   estimates, no "quality score".
5. **Ask before writing.** A period review proposes; it does not edit.

A class with one occurrence is noise. Do not turn a single bad day into a rule.

## Neither mode

- Does not change code.
- Does not merge, approve, or close a report.
- Does not invent a rule to have something to say. An empty review is a result.
