# 修改代码之前先理解代码

[English](../../guide/03-understand.md) | [简体中文](03-understand.md)

修改你不理解的代码，正是隐性回退被发布出去的原因——这一点对代理和对你的适用程度是一样的。代理出问题通常有两种方式：误解你的意图，或者缺乏把工作做对所需的上下文。[提示词里该写什么](02-tomato-mode.md#提示词里该放什么) 解决第一个问题，本页解决第二个问题。

tomato 给你提供了四个入口，每个都是可以直呼其名的技能：用自然语言（`how`、`why`、`teach`、`recall`）调用，或在支持斜杠技能的宿主上用 `/name` 简写调用。`how` 解释代码现在做了什么。`why` 挖出代码被做成这个形状的原因。`teach` 把两者融合成一份讲解。`recall` 重建你最近在某一主题上的上下文。它们中的每一个也都会让代理用你能核查的语言解释清楚自己的工作。这就是你如何监督一个可能对代码比你更熟悉的代理。

![一位侦探用放大镜研究机器蓝图，机器人在一旁取来案件卷宗；她身后的线索板上，线索被归在 /how 和 /why 之下。](../../guide/images/understanding.jpg)

## 从只读调查开始

当原因不明时，要的是调查结论，而不是修复：

```text
use the tomato-mode skill: investigate why background jobs time out every few hours. give me what we know, what data you used, and your best hypotheses. don't change any code yet.
```

“don't change any code yet”（先不要改任何代码）会把任务路由到 [Investigation `playbook`](../../../skills/tomato-mode/playbooks/investigation.md)。它会追踪代码，用 `why` 技能回答动机相关问题，并返回一份带有引用的解释。如果需要在几个选项之间做选择，它会返回一个推荐方案和一张权衡表。问一句“你用了哪些数据”，能促使代理把证据和猜测分开。当调查结论指向某个修复方案时，再作为新任务启动修复。

## 用 `how` 追踪行为

```text
use the how skill: do we dedupe notifications? is there an n+1 when we look up subscribers?
```

直接问你真正想问的问题。[`how`](../../../skills/how/SKILL.md) 会阅读代码，并以资深工程师带你熟悉子系统的深度作答，涵盖运行时流程、关键类型和不直观的部分。当宿主支持子代理时，它会把探索工作委派给一个只读子代理（指示它不得修改文件或创建提交）；不支持子代理时，则直接自己探索。

## 用 `why` 挖掘历史

```text
use the why skill: was the retry limit set to five? does the reason still hold?
```

[`why`](../../../skills/why/SKILL.md) 从记录而不是代码本身找答案。它会阅读引入该代码以及后续每次修改的提交和 PR 讨论（`git log`、`gh` 或你的代码托管平台 CLI），并在这条线索单薄时查看其他来源。答案会引用作者写下的原话，把代理自己的推断明确标为推断，并说明哪些问题是记录没有回答的——因为“没人写下为什么”本身就是一个答案。

两者可以自然配合。当你怀疑这段混乱背后有历史原因时，`do why first then how` 是个很好的提示词。

## 用 `teach` 真正理解代码

```text
use the teach skill: teach me how this PR changes retries. convince me it fixes the cause and not the symptom.
```

[`teach`](../../../skills/teach/SKILL.md) 适合一份摘要不够用的场景。它会运行 `how` 和 `why`（对于小改动，也许只跑其中一个），并把发现编织成一段平实易懂的讲解，借助一张张图表逐步展开。“说服我”（convince me）这个问法很值得反复使用。它会把一份参观式的介绍变成一段你能检验的论证。

它同样适用于检验代理自己的选择：

```text
use the teach skill: why did you implement it this way and not with a queue? what did you trade off, and why?
```

讲解式教学对代理的帮助和对你的帮助一样大。一个必须解释自己工作的代理，不得不去阅读代码并用证据支撑每一个论断，而不是自信满满地说一句就继续往下走。

## 用 `recall` 重建上下文

```text
use the recall skill: catch me up on the export work from last week
```

[`recall`](../../../skills/recall/SKILL.md) 会利用宿主可用的会话历史或导出的对话记录（如有），加上共享记录（git 历史、PR 和 issue、之前的修复、仍在触发的错误），交回一份简报，说明目前进展到哪一步、接下来该做什么。早先的决定包含着新开的代理所缺乏的上下文，因此在旧主题上开展新工作时，先加载它，再交给它新的输入：

```text
use the recall skill: my work on the virtualized list from yesterday, then read this bug report.
```

如果你想恢复的是某一个特定的分支或会话，那应该使用下面的 Session pickup `playbook`，而不是 `recall`。未经你的允许，`recall` 绝不会读取另一个项目的会话历史。

## 用 Session pickup 接手之前的工作

当另一个代理（或者上周的你）把一个做到一半的分支留下来时：

```text
use the tomato-mode skill: take over this branch. read the decision log, figure out what's done, and continue from there. don't redo finished work.
```

[Session pickup `playbook`](../../../skills/tomato-mode/playbooks/session-pickup.md) 会把之前的轨迹视为权威记录。它会重建分支状态和各项决定，指明恢复点，并对照最初的目标核实继承下来的结论，而不是从零开始重新推导一遍。

**常见坑：** 不要因为“反正代理也会去读代码”就跳过本页的技能。一个还没有建立梳理清楚的模型就开始改代码的代理，往往会在第一个看似合理的地方修表面症状。先用 `how` 的成本，比修第二个 bug 低得多。

下一页：[设计改动](04-design.md)。
