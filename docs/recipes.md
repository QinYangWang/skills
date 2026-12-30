# Prompts worth copying

[English](recipes.md) | [简体中文](zh-CN/recipes.md)

Swap in the real paths, skills, and done checks. Informal wording works.

Each `/name` below is optional slash shorthand on hosts that expose skills as slash commands. Every prompt also works in natural language on any host by naming the skill — for example `use tomato-mode: ...` instead of `/tomato-mode ...`, and `use the how skill to ...` instead of `/how ...`. See [guide page 1](guide/01-setup.md) and [the guide index](guide/README.md) for setup and conventions.

## Understand

- `/tomato-mode read <thread>. restate the underlying issue in your own words, in plain english.`
- `/in-your-own-words <long or messy ask>`
- `/sharpen <the prompt you're about to send>`
- `/reframe <what you're building, in your own words>`
- `/tomato-mode investigate why <symptom>. give me what we know, what data you used, and your best hypotheses. don't change any code yet.`
- `use the how skill to understand <subsystem>. then use the why skill to find out why it broke recently.`
- `/recall my work on <topic> from last week, then read <issue>.`
- `/teach me why you implemented it this way and not <other way>. what did you trade off?`
- `/tomato-mode take over this branch. read the decision log, find what's done, and continue. don't redo finished work.`

## Build

- Bug: `/tomato-mode <symptom>. repro first, then fix and verify.`
- Bug in an app: `/tomato-mode repro this with the verify-<app> skill. if it repros on main, fix it and show me a video as proof.`
- Bug with a cheap test: `/tomato-mode repro <bug> first. if there's a cheap test path, use the tdd skill. then fix and rerun.`
- Feature: `/tomato-mode add <behavior>. <current output> stays byte-identical. verify both.`
- Refactor: `/tomato-mode move <code> into one module, zero behavior change. record the current output first and prove it's unchanged after.`
- Perf: `/tomato-mode <operation> takes <time> on <fixture>. trace it, fix the measured cause, show me before and after.`

## Design and plan

- `/tomato-mode prototype a few options for <feature>. take screenshots or videos for me to compare.`
- `/tomato-mode we need <feature>. use the architect skill first, and answer open questions with prototypes. let me review before proceeding.`
- `/tomato-mode write a tutorial for how i would use <new package> first. then use the teach skill to show why it beats the current one.`
- `ask the arena skill for a second opinion on this thread and our approach.`
- `/tomato-mode turn this design into a plan. small verifiable PRs, each with its own verification steps.`
- `/tomato-mode plan the migration of <library> to <target>. small verifiable PRs. the result must match the original exactly, bugs included.`

## Review and ship

- `/interrogate the whole branch, but skeptically. don't change anything yet. no nitpicks unless it's a real bug or regression.` Read the Dropped list too.
- `/no-prose <dir or repo>` audits agent-facing markdown, encodes enforceable rules in code and lints, and prunes the rest by blinded ablation.
- `/create-formal-verification-skill prove <property> holds in <module>, even when <steps> interleave or retry.` After merges or refactors in that code: `use the maintain-formal-verification-skill skill`.
- `/swarm check every package under <dir> against its check script. one worker per package. one report.`
- `/tomato-mode open the pr. small ordered commits, evidence in the description.`
- `/tomato-mode babysit this pr. get it green.` For status only: `/tomato-mode check on pr <number>. anything outstanding?`
- `/tomato-mode land the stack.`

## Away and back

- `/tomato-mode im going to bed. <goal> in a fresh worktree off <base>. done means <checks>. keep a decision log. don't ask me before committing. use the loop skill with a checkable stop condition until done or <deadline>. if you're truly stuck after a few hours, stop and write up why.`
- `/show-me-your-work catch me up on what you did last night.` Read its Attention section first.
- `/ketchup` catches you up on this chat since your last message and lists every call that waits on you.
- `/tomato-mode full autopilot on this queue. each item is independent.`
- `/tomato-mode autopilot these changes, but don't merge. i'll land them.`
- `/reflect capture what we learned so the next run doesn't repeat it.` Approve only edits that change a future decision.
- `/bro` restates the last reply in plain words.
