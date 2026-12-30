# 值得直接套用的提示词

[English](../recipes.md) | [简体中文](recipes.md)

把其中的真实路径、技能和完成标准替换进去即可。措辞随意一点也没关系。

下面每个 `/名称` 都是在将技能暴露为斜杠命令的主机上使用的可选斜杠简写。每条提示词在任意主机上也可以用自然语言并点名技能来工作——例如用 `use tomato-mode: ...` 代替 `/tomato-mode ...`，用 `use the how skill to ...` 代替 `/how ...`。配置和约定参见[指南第 1 页](guide/01-setup.md)和[指南索引](guide/README.md)。

## 理解

- `/tomato-mode read <thread>. restate the underlying issue in your own words, in plain english.`
- `/in-your-own-words <long or messy ask>`
- `/sharpen <the prompt you're about to send>`
- `/reframe <what you're building, in your own words>`
- `/tomato-mode investigate why <symptom>. give me what we know, what data you used, and your best hypotheses. don't change any code yet.`
- `use the how skill to understand <subsystem>. then use the why skill to find out why it broke recently.`
- `/recall my work on <topic> from last week, then read <issue>.`
- `/teach me why you implemented it this way and not <other way>. what did you trade off?`
- `/tomato-mode take over this branch. read the decision log, find what's done, and continue. don't redo finished work.`

## 构建

- Bug：`/tomato-mode <symptom>. repro first, then fix and verify.`
- 应用中的 Bug：`/tomato-mode repro this with the verify-<app> skill. if it repros on main, fix it and show me a video as proof.`
- 容易写测试的 Bug：`/tomato-mode repro <bug> first. if there's a cheap test path, use the tdd skill. then fix and rerun.`
- 新功能：`/tomato-mode add <behavior>. <current output> stays byte-identical. verify both.`
- 重构：`/tomato-mode move <code> into one module, zero behavior change. record the current output first and prove it's unchanged after.`
- 性能：`/tomato-mode <operation> takes <time> on <fixture>. trace it, fix the measured cause, show me before and after.`

## 设计与规划

- `/tomato-mode prototype a few options for <feature>. take screenshots or videos for me to compare.`
- `/tomato-mode we need <feature>. use the architect skill first, and answer open questions with prototypes. let me review before proceeding.`
- `/tomato-mode write a tutorial for how i would use <new package> first. then use the teach skill to show why it beats the current one.`
- `ask the arena skill for a second opinion on this thread and our approach.`
- `/tomato-mode turn this design into a plan. small verifiable PRs, each with its own verification steps.`
- `/tomato-mode plan the migration of <library> to <target>. small verifiable PRs. the result must match the original exactly, bugs included.`

## 审查与交付

- `/interrogate the whole branch, but skeptically. don't change anything yet. no nitpicks unless it's a real bug or regression.` 也读一读"已舍弃"（Dropped）列表。
- `/no-prose <dir or repo>` 会审计面向代理的 Markdown，把可强制的规则写进代码与 lint 中，并通过盲测消融（blinded ablation）剪掉其余内容。
- `/create-formal-verification-skill prove <property> holds in <module>, even when <steps> interleave or retry.` 在该代码发生合并或重构之后：运行 `use the maintain-formal-verification-skill skill`。
- `/swarm check every package under <dir> against its check script. one worker per package. one report.`
- `/tomato-mode open the pr. small ordered commits, evidence in the description.`
- `/tomato-mode babysit this pr. get it green.` 只想看状态时：`/tomato-mode check on pr <number>. anything outstanding?`
- `/tomato-mode land the stack.`

## 离开与回来

- `/tomato-mode im going to bed. <goal> in a fresh worktree off <base>. done means <checks>. keep a decision log. don't ask me before committing. use the loop skill with a checkable stop condition until done or <deadline>. if you're truly stuck after a few hours, stop and write up why.`
- `/show-me-your-work catch me up on what you did last night.` 先读它的 Attention（需要关注）部分。
- `/ketchup` 让你快速了解这次聊天自你上次发消息以来发生了什么，并列出所有等你拍板的决定。
- `/tomato-mode full autopilot on this queue. each item is independent.`
- `/tomato-mode autopilot these changes, but don't merge. i'll land them.`
- `/reflect capture what we learned so the next run doesn't repeat it.` 只批准那些会改变未来决策的修改。
- `/bro` 用大白话重述上一条回复。
