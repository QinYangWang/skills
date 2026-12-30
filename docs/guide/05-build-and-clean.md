# Build the change and clean the diff

[English](05-build-and-clean.md) | [简体中文](../zh-CN/guide/05-build-and-clean.md)

The build playbooks share one discipline. Say what you observed, and let the playbook demand the evidence. This page shows what to put in the prompt for each common build task, then the cleanup habit that keeps diffs reviewable.

All skills named here work by skill name in plain language; `/name` is optional slash shorthand on hosts that expose skills as slash commands.

## Prompt each build playbook with what you know

A bug prompt states the symptom and asks for a reproduction first:

```text
tomato-mode: this command emits two records after a retry. repro first, then fix and verify.
```

A feature prompt states the behavior and what must not change:

```text
tomato-mode: add a --json flag. text output stays byte-identical. verify both forms.
```

A refactoring prompt pins behavior before structure moves:

```text
tomato-mode: move parsing into one module, zero behavior change. record the current output first and prove it's unchanged after.
```

A perf prompt states the measurement, not an impression:

```text
tomato-mode: startup takes 1.8s on this fixture. trace it, fix the measured cause, show me before and after.
```

Each of these routes to its playbook ([Bug fix](../../skills/tomato-mode/playbooks/bug-fix.md), [Feature](../../skills/tomato-mode/playbooks/feature.md), [Refactoring](../../skills/tomato-mode/playbooks/refactoring.md), [Perf issue](../../skills/tomato-mode/playbooks/perf-issue.md)), and the playbook supplies the steps you didn't type: reproduce before fixing, name the data shape before implementing, pin behavior before restructuring, profile before optimizing.

For sustained improvement of one number, there's the [Hillclimb playbook](../../skills/tomato-mode/playbooks/hillclimb.md). Give it the metric, a target, and a floor on attempts, and it loops one hypothesis at a time with a frozen measurement harness. It keeps wins and reverts everything else.

Both perf playbooks run the [`benchmark-checklist`](../../skills/benchmark-checklist/SKILL.md) skill on their numbers. Perf issue vets its baseline and every number after it, and Hillclimb vets its harness before freezing it. [Verify and ship](06-verify-and-ship.md#vet-a-measured-number-with-benchmark-checklist) shows when to invoke it yourself.

Sometimes you want the cause before any fix. For a live symptom, such as a leak, an idle CPU spin, or a visual glitch, the [Runtime forensics playbook](../../skills/tomato-mode/playbooks/runtime-forensics.md) instruments the running process. For a profile you already captured, the [Trace forensics playbook](../../skills/tomato-mode/playbooks/trace-forensics.md) reads the artifact and maps the hot frame to source. Both return a diagnosis, not a fix:

```text
tomato-mode: here's a cpuprofile from the slow startup. tell me where the time goes and which source lines own it. no fix yet.
```

## Write the failing test first with `tdd`

When a bug has a cheap local test path, the whole prompt can be two words after naming the skill:

```text
use the tdd skill: implement
```

In context, that's enough. [`tdd`](../../skills/tdd/SKILL.md) writes the smallest test that fails for the intended reason, then the fix, then reruns the test. If a test would need broad harness setup or brittle mocks, the skill says so and uses the closest executable check instead. Don't force a test where a real command is stronger evidence.

## Load the TypeScript rules by name

The [`typescript-best-practices`](../../skills/typescript-best-practices/SKILL.md) skill turns type-system principles into concrete rules: discriminated unions, `unknown` at boundaries, exhaustive variants, schema-derived types. Name the skill (`use the typescript-best-practices skill`) when a task touches `.ts` or `.tsx` files so its rules load.

## Clean before you commit

The [Opening a PR playbook](../../skills/tomato-mode/playbooks/opening-a-pr.md) runs [`deslop`](../../skills/deslop/SKILL.md) on the diff before each commit, and `tomato-mode` applies the [`unslop`](../../skills/unslop/SKILL.md) skill to the PR description and commit bodies. `deslop` cleans code slop (unneeded comments, dead compatibility paths, over-defensive guards) out of the diff. You can also run it directly:

```text
use the deslop skill on the diff
```

For prose, `unslop` takes a target and any extra rules you have:

```text
use the unslop skill on the readme changes, no emdashes
```

You'll develop your own shorthand. The skill reads intent fine from terse prompts like `unslop that, tighten it`.

## Strip the comments with `no-comments`

Comments need their own pass, and not from the agent that wrote them. An author defends its comments the way you'd defend yours. So before review, hand them to fresh eyes:

```text
use the no-comments skill on the diff
```

[`no-comments`](../../skills/no-comments/SKILL.md) spawns a fresh read-only reviewer subagent (when your host supports subagents; otherwise a separate review pass) guided by its [comment reviewer checklist](../../skills/no-comments/references/comment-reviewer.md): license headers, doc comments on a public API, links that explain what code can't, and behavior forced by an external dependency you can't reshape survive; narrating comments go. A surprise in your own code gets no such pass — the comment comes back as a refactor flag, and `no-comments` fixes the flags it accepts at the root cause. When a comment claims a constraint like "do not remove", the skill offers to encode the claim as a type, test, or lint. Either way, the comment comes out.

The division of labor is worth keeping straight. `deslop` cleans slop out of the code, `unslop` cleans it out of prose, and `no-comments` hands the comments to a reviewer who didn't write them. For building repeatable local harnesses to drive a CLI or browser UI during cleanup and checks, see [`control-cli`](../../skills/control-cli/SKILL.md) and [`control-ui`](../../skills/control-ui/SKILL.md).

**Pitfall:** cleanup is not optional polish. A diff with narrating comments and defensive dead weight reads as unfinished to reviewers, and the extra code is where the next bug hides. If the diff feels padded, ask for `deslop` before you commit, not after review calls it out.

Next: [Verify the result and open a PR](06-verify-and-ship.md).
