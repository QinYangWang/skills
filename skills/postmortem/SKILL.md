---
name: postmortem
description: "Turn a regression, revert or hotfix into the check that catches the next one: symptom, root cause, layer, fix, and the row the review now runs. Use after something had to be fixed twice, reverted, or hot-fixed after a release. No evidence, no entry."
---

# Postmortem

Something already went wrong, twice or expensively. Write the rule that makes the
next one visible, and the check that fails when it happens again.

## Write one only when

- the same behavior was fixed twice, or a fix was reverted, or a hotfix shipped
  within days of a release, or a report was reopened;
- you can name the commit, the issue or the incident.

One bad day is noise. No evidence is an opinion — say that and stop.

## The entry

Append to `docs/POSTMORTEMS.md`:

```md
## P-001 — <the rule, one line, imperative>

- **What happened**: <#issue / commit>, <the consequence>.
- **Cause**: <the mechanism, not the person>.
- **Layer**: <process | code | permissions | docs>.
- **Fix**: <commit>.
- **Check**: <the row in docs/REVIEW.md, or the test/lint that now catches it>.
- **Tags**: `<module, symptom>`.
```

## Fix at the highest level that works

Work down this list and stop at the first that holds. Documentation is last,
because a rule only prose can enforce is a rule nobody runs.

1. **Architecture** — one owner per state, one supported way to do the task, the
   wrong import fails to compile or 404s.
2. **Types** — the bad state cannot be written.
3. **Lint or CI** — the error names the file, function or call to use instead.
4. **Test** — a guard at the lowest layer that fails on `main`.
5. **Prose** — one sentence, linked to the incident.

## Prove the check

Revert the fix in a scratch branch and watch the check fail. If it cannot fail,
it is decoration: record it as unproven and say why in the entry. An unproven
check is better than none only when a reader can see that it is unproven.

## Then

- Add the row to `docs/REVIEW.md` with `← P-001`. No row, no entry.
- If the real problem is an unsettled choice rather than a mistake, write an ADR
  instead and link it from the entry.
- Seen a third time: the layer is wrong. Go up the list; do not add a fourth
  wording of the same rule.
- Covered by a test now? Keep one line naming the test and move the rest to
  `Archived`. The test is the lesson.
- A rule that names a path belongs in that module's docs too, one line. Do not
  copy the entry there.

## What not to do

- Do not name people or attribute intent; write the mechanism.
- Do not write a timeline. That belongs in an incident record, if one exists.
- Do not turn a period review's findings into entries by yourself; the review
  proposes, the user decides.
