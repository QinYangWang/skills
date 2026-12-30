# The tomato guide

[English](README.md) | [简体中文](../zh-CN/guide/README.md)

tomato works best when you stop micromanaging the agent. You describe what you want and how you'll know it's done. The **tomato-mode** skill picks the playbook, runs the other skills as the steps need them, and shows you the evidence. This guide teaches that habit with realistic prompts.

**How to invoke skills:** every skill in this guide works by name in natural language on any agent host — for example `use the tomato-mode skill: ...` or `tomato-mode: ...`. In code blocks, `/name` is slash shorthand on hosts that expose skills as slash commands; it is always optional. When an agent routes to another skill internally, it uses the host's skill-loading mechanism if the skill is listed, or reads that skill's `SKILL.md` directly and follows it. All links in this guide point to local files in this repository, which are the authoritative copies.

Here's what you'll learn:

1. [Set up tomato](01-setup.md). Install the skills and pick your models.
2. [Route work through `tomato-mode`](02-tomato-mode.md). Give it a goal and watch it pick a playbook.
3. [Understand the code](03-understand.md). A read-only investigation, then `how`, `why`, `teach`, and `recall` before you edit anything.
4. [Design the change](04-design.md). `architect`, `arena`, `swarm`, `interrogate`, prototypes, and plans before code locks in a shape.
5. [Build and clean the change](05-build-and-clean.md). The build playbooks, `tdd`, `unslop`, and `no-comments`.
6. [Verify and ship](06-verify-and-ship.md). Prove behavior on the real app, formally verify what tests rarely reach, vet numbers with `benchmark-checklist`, then open a focused PR and drive it to merge-ready.
7. [Run work while you sleep](07-overnight.md). Trust before loops, an overnight contract, a decision log you can audit, and coordinating several workstreams and schedules.
8. [Steer with principle names](08-principles.md). The 24 names that redirect an agent mid-task.
9. [Make it yours](09-make-it-yours.md). Your own mode skill, `correct` for repeated mistakes, and how to test a skill change.
10. [Recipes and pitfalls](10-recipes-and-pitfalls.md). Prompts to copy and mistakes to skip.

Read the pages in order the first time. After that, each page stands alone.

When you're stuck, or can't tell which skill fits, check the skill tables in the repository `README.md` or ask your agent in plain language:

```text
which skill should i use to review this branch?
```

Ask for an answer and a suggested prompt when you want to review them before starting the work, since a tomato run spends real tokens.

## If you only remember one thing

Give the agent a goal and a way to check it, in your own words:

```text
use the tomato-mode skill: the export writes duplicate rows when a retry lands mid-run. repro first, then fix and verify.
```

You don't need to name a playbook or list skills. "repro first" and a checkable outcome are all the routing signal `tomato-mode` needs. It matches the Bug fix playbook, copies the steps into a todo list (or a Markdown checklist), and calls the right skills as each step fires.

Next: [Set up tomato](01-setup.md).
