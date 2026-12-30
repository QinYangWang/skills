---
name: no-comments
description: "Run a ruthless comment-and-suppression review with a read-only reviewer subagent, fix accepted findings, and offer encodings for claimed constraints."
---

# No comments

Spawn a fresh reviewer to hunt removable comments and suppressions. Act on accepted findings.

Defer to the reviewer's fresh perspective.

## Scope

Use the caller's files or diff. Otherwise use the current diff against the base branch, default `main`, including the working tree.

## Steps

1. Record `git status --short`, then spawn a general-purpose subagent with the host's delegation tool. Tell it to read `<absolute path to this skill's folder>/references/comment-reviewer.md` before starting and follow it on the scoped files or diff. Inline the rules from that file only if the subagent cannot read files. Instruct it to report only and never edit application files or create commits. If subagents are unavailable, run the review pass in the current context by reading [`references/comment-reviewer.md`](references/comment-reviewer.md) and applying its rules to the scope. Do not restate or relax its rules.
2. Compare `git status --short` afterward and discard any reviewer-made edits. Inspect the report and diff. Reject scope escapes, exception-protected deletions, misstated `MUST KILL` reasons, and flags that treat kept intentional code as guilty. Reshape flags on our-code surprises stay actionable. Do not restore those comments. A keep survives only with proof it is about something we cannot change. Audit missed scoped lint and TypeScript suppressions. Correctness or safety suppressions stay actionable `MUST KILL`s. Restore deletions only with exact exceptions and scoped proof. Before accepting thin `IMPORTANT` or `do not remove` kills or keeps, trace their symbol or use the **why** skill ([`../why/SKILL.md`](../why/SKILL.md), loaded through the host's skill-loading mechanism if listed) on it. If a kill is ambiguous, do not restore. If a keep is refuted or still ambiguous, delete it. Revert reviewer-side mistakes or rerun one rejected report with the failure named. Reject a second, report it open, and fail this run.
3. Fix trivial accepted flags directly by deleting a dead path, dropping a parameter, or using the real API. If any fix needs a shape, load and follow the **architect** skill ([`../architect/SKILL.md`](../architect/SKILL.md) or via the host's skill-loading mechanism) once for the accepted set and surrounding code. Stop at the sketch. Architect shapes. Step 4 implements.
4. Implement the smallest root-cause fix in scope. Remove every named workaround. If the root cause is out of scope, land the smallest in-scope fix and report the rest open. The **principle-fix-root-causes** and **principle-redesign-from-first-principles** skills guide intent only. Neither authorizes widening the fence nor fixing instances outside it. Never bolt on symptom guards.
5. Constraint comments say `do not remove`, `do not change wording`, or `talk to X before changing`. Leave keeps about things we cannot change. Offer the cheapest in-scope type, runtime, test, or CI lint. Wait for interactive approval. Unattended and eval require caller pre-approval. If approved, encode then delete. Otherwise delete, report the constraint open, and sketch out-of-scope work.
6. Report the deletion count, restored comments, reruns, architect sketch, fixes, encoding offers, encodings, unenforced constraints, and other open work.
