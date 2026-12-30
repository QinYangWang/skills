# 写代码之前先做设计

[English](../../guide/04-design.md) | [简体中文](04-design.md)

面对困难的设计，只尝试一次会把模型想到的第一个形状锁死。`architect` 技能在实现之前敲定类型与边界。`arena` 让多个方案针对同一份任务简报展开尝试，并融合各自最好的部分。`interrogate` 让审查者设法挑破结果。当工作的重点是覆盖面而不是设计综合时，`swarm` 会把切片或竞赛分支分发出去并行执行，再汇总它们的结果。

用平实的语言点名技能即可调用，在将技能暴露为斜杠命令的主机上也可以使用 `/名称` 简写。

最常见的两个设计错误，是直接拿代理的第一个设计来用，或者反复打磨一份从未经过代码检验的计划。本页解决这两个问题。你通过代码来做规划。原型回答悬而未决的问题，README 或教程设定目标，书面计划最后才写。

![Three robots draft competing bridge models at their own tables under /architect, /arena, and /interrogate panels, while a judge robot with a clipboard inspects skeptically.](../../guide/images/design.jpg)

## 用 `architect` 敲定形态

```text
use the architect skill: design the import pipeline before writing any code. i care most about how callers use it.
```

[`architect`](../../../skills/architect/SKILL.md) 会先追踪这次修改触及的每一个系统。然后勾勒出两种不同形态，各自包含类型、函数签名和模块边界，并挑选出状态各有唯一属主、每项任务只有一种做法、调用者需要了解最少细节的那一种。面对大型或争议较大的设计，它会改为运行 `arena`，而不是独自勾勒方案。如果你想在写任何代码之前先看到设计，在提示词里说出来。

设计并不是一旦写代码就神圣不可更改。如果同一个变通办法反复出现，`architect` 会重新设计，而不是继续打补丁绕开它。

## 用 `arena` 展开多路尝试

```text
use the arena skill: take my prompt to the arena verbatim. i want to compare their proposals with yours.
```

[`arena`](../../../skills/arena/SKILL.md) 是底层的通用工具。N 个子代理（通过主机的委派工具派生；不支持子代理时则顺序运行）尝试同一份设计或代码任务简报，每个子代理都在自己独立的 `git worktree`（基于指定基准提交）或独立目录中写入。一个全新、独立的子代理会根据评分细则为每个候选方案打分——主机支持选择模型时，使用与候选方案不同的已配置模型；不支持时则使用默认模型，并注明跨模型多样性缺失。协调者从头到尾通读每个候选方案，选出一个基座，把落选方案中最好的想法嫁接进来，并验证结果。

```mermaid
flowchart LR
    A[One task] --> B[Configured panel]
    B --> C[Candidate 1]
    B --> D[Candidate 2]
    B --> E[Candidate N]
    C --> F[Independent judge]
    D --> F
    E --> F
    F --> G[Pick a base]
    G --> H[Graft the best parts]
    H --> I[Verify]
```

评审阵容来自你的 [`setup-tomato`](../../../skills/setup-tomato/SKILL.md) 配置（`.tomato/models.md` 或 `~/.config/tomato/models.md`），你也可以按任务调整。如果阵容里所有条目都是 `inherit`，arena 仍会在会话所用模型上派生 N 个候选方案，并赋予它们不同的视角。决策重要时要求更多候选，不重要时要求更少：

```text
use the arena skill on this, 5 candidates. the cache key format is expensive to change later.
```

## 用 `swarm` 覆盖切片与竞赛分支

```text
use the swarm skill: check every package under packages/ against its check.sh. one worker per package. one report.
```

[`swarm`](../../../skills/swarm/SKILL.md) 把 N 个工作者分发到相互独立的切片、覆盖矩阵、验收关卡通道、探索分区或预先声明的竞赛分支上，每个工作者都在自己的工作树或目录中。每个工作者拿到自己的范围和检查项，然后报告 `PASS`、`ISSUES` 或 `BLOCKED`。父代理等待这些工作者完成，返回一份紧凑的报告，列出任何缺口或未完成的工作者。

当并行能带来覆盖面，或能让独立的检查项同场竞速时，就用它。`arena` 给每个工作者同样的设计或代码简报，然后选一个基座并嫁接最好的部分。`swarm` 则覆盖各个切片，或按照预先声明的选择规则跑一场竞赛。它不使用选基座和嫁接那套流程。

## 用 `interrogate` 挑破它

```text
use the interrogate skill: the whole branch, but skeptically. no nitpicks unless it's an actual bug or regression.
```

[`interrogate`](../../../skills/interrogate/SKILL.md) 把改动及其意图交给已配置模型上的审查者，每位审查者都针对真实代码跑一遍，设法把它挑破。独立的审查者会发现不同的故障。一个发现只有在重跑它的命令后，确实复现了违背意图的故障，才能保留下来。报告会列出每一个经过验证的发现及发现它的审查者，然后列出每位审查者舍弃了哪些发现以及原因，并且不会对你的文件做任何修改。

也读一读"已舍弃"（Dropped）列表。你可以推翻它的结论。

## 用原型代替争论

永远不要直接拿第一个设计。要求给出几个方案，从你能看到的证据中挑选：

```text
use the tomato-mode skill: prototype a few options for the new dropdown menu. take screenshots or videos for me to compare.
```

[原型 playbook](../../../skills/tomato-mode/playbooks/prototype.md)会在临时目录里搭建用完即弃的草样，把各个变体放在同一个切换器后面，逐个驱动它们，并截取截图或计时数据。它不仅适用于 UI，也适用于行为和算法。原型是用代码做规划。它们让代理通过运行实际东西来回答自己的疑问，而不是来问你，同时也为你想不到的方案留出了空间。

同样的思路可以放大到真正的设计中。把 `architect` 与原型搭配起来，并保留一道审查关卡：

```text
use the tomato-mode skill: we need rate limiting for external webhooks. use the architect skill first, and answer open questions with prototypes. let me review before proceeding.
```

不要在对立审查上浪费火力去攻击一份抽象计划。`interrogate` 会舍弃所有未被运行验证的发现，所以一份没有代码支撑的计划几乎没给它什么可挑破的东西。让原型去定夺那些问题，然后审查实际构建出来的东西。

## 共享代码先写 README

对于会被其他代码使用的包或 API，从用户会读的文档开始：

```text
use the tomato-mode skill: write a tutorial for how i would use the new config package first. then use the teach skill to show why it beats the current one.
```

先写教程会迫使你站在调用者的视角。你向一个假想用户描述 API，再反向推导到实现。文档也会成为一个具体的目标，供代理检验自己的工作。当文档本身很重要时，点名 [`technical-writing`](../../../skills/technical-writing/SKILL.md) 技能，好让教程保持教程的样子，而不是同时滑向参考资料和概念讲解。

## 设计定下来之后再写计划

tomato 刻意不设独立的规划技能。如果你的主机有计划模式（plan mode）就用它，或者在设计敲定后要求一份书面计划：

```text
use the tomato-mode skill: turn this design into a plan. small verifiable PRs, each with its own verification steps.
```

[多阶段计划 playbook](../../../skills/tomato-mode/playbooks/multi-phase-plan.md)先用原型敲定所有剩余疑问，然后为每个 PR 写一节，每节末尾都附上改动确实有效的证据。单靠测试套件通过不算这种证据。计划本身就是交付物。该 playbook 不会去实现它，只有你说开始，执行才会启动。

对于迁移任务，在提示词里写明标准：

```text
tomato-mode: plan the migration of our ui library to the new styling system. small verifiable PRs, each with visual regression checks. the result must match the original exactly, bugs included.
```

"包括原有的 bug"能防止迁移过程中悄悄修复问题——否则新旧输出就没法对比了。对于跨越好几天的项目，可以把计划暂时提交到仓库里，让其他代理看到正在进行的工作。工作落地后把它删掉。

## 一个任务值得做多少设计工作？

你可能会想是不是每个改动都需要这些。不是的。大多数改动完全不需要。粗略的判断阶梯如下：

- 一个已收尾的小改动，你不太放心：只需要 `interrogate`。
- 跨越函数边界或转移状态属主的改动：值得用 `architect`；当设计庞大或有争议时，它还会带上 `arena`。
- 独立的决策，且独立尝试有帮助，比如命名、格式或算法：直接用 `arena`。
- 覆盖矩阵、一组并行检查，或预先声明了分支的竞赛：用 `swarm`。
- 可以通过实际运行来回答的开放问题，比如布局、耗时或某种做法：做原型，不要争论。
- 有争议且回退代价高昂的设计：先 `architect`，发布前再 `interrogate`。
- 横跨多个 PR 的工作：在设计定下来之后写一份计划。

`tomato-mode` 已经应用了这条阶梯。跨边界的工作会自动触发 `architect`，所以直接点名这些工具，主要是因为你想要比默认更多或更少的审查力度。

下一篇：[构建并清理改动](05-build-and-clean.md)。
