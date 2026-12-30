# 通过 `tomato-mode` 分派工作

[English](../../guide/02-tomato-mode.md) | [简体中文](02-tomato-mode.md)

`tomato-mode` 技能是统一入口。你给它一个目标，它会匹配二十二个 playbook（操作手册）之一，把该 playbook 的步骤复制到待办列表（或 Markdown 清单）中，并在步骤需要时调用其他技能。在本页中，你将了解什么样的提示词是好的提示词，以及它实际上可以有多简短。

在支持自然语言的环境中，可以用 `use the tomato-mode skill: ...` 调用它；在将技能暴露为斜杠命令的主机上，也可以使用 `/tomato-mode ...`。

![A dispatcher pulls a switch lever to route robots on rail handcars toward lit gates, under a /tomato-mode departure board listing BUG FIX, FEATURE, and INVESTIGATION.](../../guide/images/router.jpg)

## 你的提示词会经历什么

```mermaid
flowchart TD
    A[Your prompt] --> B[tomato-mode]
    B --> C[Read the Principles section]
    C --> D{Match the task}
    D -->|Read-only question| E[Investigation]
    D -->|Defect| F[Bug fix]
    D -->|New behavior| G[Feature]
    D -->|Structure only| H[Refactoring]
    D -->|Measured slowness| I[Perf issue]
    D -->|Large work or no match| J[figure-it-out]
    E --> K[Verify and report]
    F --> K
    G --> K
    H --> K
    I --> K
    J --> K
```

上图展示了常见的路由路径。此外还有用于指标持续优化（hillclimbing）、诊断运行时症状与捕获的跟踪记录、原型制作、视觉一致性、编写与评估技能、自主运行、发起 PR、跟进 PR 或 PR 栈直至可合并、交付已验证的 PR 栈、自动驾驶式运行 PR 队列或 PR 栈、恢复会话、安全暂停、多阶段计划以及清理工作树的 playbook。[playbook 目录](../../../skills/tomato-mode/playbooks/)收录了完整列表。

## 说出目标，省去繁文缛节

你不需要写规格说明书。只需说明哪里出了问题或你想要什么，再加上你已经知道、能为代理节省时间的信息：

```text
tomato-mode: users get two notifications after a retry. repro first, then fix and verify.
```

这就是一个 Bug fix 提示词。"repro first"（先复现）是真实的约束，而不是客套话，playbook 会遵守它。你会看到待办列表逐渐填入 Bug fix 的各个步骤。

## 提示词里该放什么

一条有用的提示词最多包含五样东西，每一样用一句话就能说清：

- **目标。** 说明哪里出了问题，或者你想要什么。
- **完成标准。** 它必须能够判定通过或不通过。"让它更好"和"做上一个小时"都不算标准。
- **你想看到的证据。** 要求提供真实的命令输出、流程演示视频、存储的值，或前后对比的数字。
- **你已经知道的信息。** 一个症状、一条复现步骤、一行日志或一个链接，都能省去代理的一次搜索。
- **真实的约束。** "repro first"（先复现）、"don't change any code yet"（暂时不要改任何代码）、"zero behavior change"（行为零变化）和"let me review before proceeding"（先让我审查再继续）各自都会改变代理的行动。

下面是一条集齐这五要素的提示词：

```text
use the tomato-mode skill: the csv export drops its last row since yesterday's deploy. failing job id is 4812. repro first, then fix. done means the 60k-row fixture exports every row. show me the row counts before and after.
```

有两样东西最好不写：

- **怎么做。** 说明要达成什么，给代理留出空间去找到比你设想更好的路径。指定一串技能列表也是一样，详见下文的常见误区。
- **你一开始对原因的推测。** 说出口猜测会把搜索范围窄化到你指的地方。先让代理复述问题，再分享你的直觉。

面对冗杂的报告（比如一长串讨论或含糊的 bug 描述），把复述设为第一步：

```text
use the tomato-mode skill: read this thread. restate the underlying issue in your own words, in plain english. don't change any code yet.
```

理解偏差会在复述中暴露出来，而此时还没有改任何代码。在那时纠正它，你只需花一条消息，而不是一次错误的修复。如果只想做复述、不进入任何 playbook，可以调用 [`in-your-own-words`](../../../skills/in-your-own-words/SKILL.md) 技能。它会复述代理所理解的目标，以及你试图解决的问题。

当你不确定提示词的方向是否准确时，可以在发送前先对它运行 [`sharpen`](../../../skills/sharpen/SKILL.md) 技能：

```text
use the sharpen skill: write a migration guide for the v2 config format.
```

代理会指出顶尖专业人士会做而你没要求的事、他们会从哪些最原始的素材入手、会使用哪些方法和工具，以及除了你或代理之外什么能证明结果是对的。然后它会重写你的提示词，准确要求这些内容——更深入，而不是更庞大。重写后的提示词会要求代理对任何能通过实验定夺的选择先做原型，并根据观察结果推荐方案；产品和偏好方面的选择则留给你。它本身不会去执行这个任务。阅读重写后的版本，然后发送它，例如交给 `tomato-mode`。

当你说不清自己想要什么时，先在你自己的描述和文件上运行 [`reframe`](../../../skills/reframe/SKILL.md) 技能：

```text
use the reframe skill: the settings page saves some fields right away and others only on submit, and people lose edits.
```

代理会给出 8 到 12 个专家术语，按各自能多大程度改变你要构建的东西来排序。每个术语都会附上：它对应你描述中的哪一部分、一个正在使用它的真实项目（链接已核验），以及它能让你向代理提出什么要求。它还会从 2 到 3 个用不同名字解决过同一问题的相邻领域借用术语，并说明每个类比在哪里会失效。然后它用这些新词重写你的描述。你可以发送重写后的版本，或者对它再运行一次 `sharpen`。

## 简短的后续指令

当对话中已经带有上下文时，提示词可以缩短到几乎为零。下面这些就足够了：

```text
tomato-mode: do it
```

```text
continue
```

```text
keep going until done
```

简短之所以有效，是因为 playbook 保住了结构。在很长的对话中，附加在单条消息上的技能可能会逐渐淡出上下文，所以如果后续指令偏离了轨道，就说 `keep tomato-mode active for this task`，或者在下一个任务开始时再次以 `tomato-mode` 开头。你的话语传递意图，技能提供严谨性。

## 用"new task"切换任务

长对话会积累上一个任务的上下文。当你转换话题时，明确说出来：

```text
tomato-mode new task: figure out why the cache entry survives logout. don't change any code yet.
```

"new task"告诉 `tomato-mode` 重新匹配，而不是继续之前的 playbook。"don't change any code yet"则把这次任务锁定在 Investigation（调查）。如果没有这两个短语，一个进行中的 Feature playbook 往往会把你的问题当成下一个功能步骤。

## 给并行工作各自独立的工作树

如果你在一台电脑上让多个代理同时处理同一个仓库，它们会争抢工作树、端口和构建产物。对于可写入的并行工作，给每个工作者在它自己的 `git worktree` 上分配一个指定的基准提交或分支（对于非 git 产物，则分配独立的输出目录）。这样每个工作者都可以安装依赖、用自己的端口运行你的应用，并录制结果视频，而不会碰到你的检出目录。结果合并后，安全地清理临时工作树。

一开始就要求使用工作树：

```text
tomato-mode new task: branch off <base> in a fresh worktree, then port the parser change there.
```

工作树会消耗磁盘和机器资源，所以笔记本电脑一次通常只能跑几个。[发起 PR playbook](../../../skills/tomato-mode/playbooks/opening-a-pr.md)已经会在工作树中进行代码修改，所以大多数时候只有当你关心特定的基准或位置时才需要特别说明。

工作树会不断累积。当磁盘吃紧时，可以问：

```text
tomato-mode: what's eating my disk? prune the worktrees that are safe to prune.
```

[工作树清理 playbook](../../../skills/tomato-mode/playbooks/worktree-cleanup.md)会按合并状态、未提交的工作以及哪些会话仍在触碰它来对每个工作树分类。它只删除有证据表明可以安全删除的项；任何持有未提交工作的项都会停下来交由你决定。

## 让它自己继续跑

当你要离开时，说明完成标准，然后放手：

```text
tomato-mode: im stepping away. keep going until the migration check reports zero old callers. log your decisions.
```

你稍后会审查的工作会路由到 [`figure-it-out`](../../../skills/figure-it-out/SKILL.md) 技能，由它设计本次运行的各个阶段，并维护一份 [`show-me-your-work`](../../../skills/show-me-your-work/SKILL.md) 决策日志。[在你睡觉时运行工作](07-overnight.md)介绍了完整的夜间运行约定。

**常见误区：** 不要在提示词里罗列技能（比如"use architect, then arena, then interrogate..."）。playbook 已经排好了它们的顺序，手写顺序通常会重排或漏掉 playbook 原本保留的步骤。只有当你想覆盖某个特定选择时，才点名某个技能。

阅读 [`tomato-mode`](../../../skills/tomato-mode/SKILL.md) 本身可了解完整的路由规则。

下一篇：[理解代码](03-understand.md)。
