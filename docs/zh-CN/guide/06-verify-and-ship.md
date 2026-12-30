# 验证结果并发起 PR

[English](../../guide/06-verify-and-ship.md) | [简体中文](06-verify-and-ship.md)

“能编译通过”算不上证据。[Prove It Works 原则](../../../skills/principle-prove-it-works/SKILL.md)要求代理在报告成功之前检查真实产物，而你的职责是让“真实产物”变得可检查。本页涵盖：说明完成条件、核查测得的数字、为你的应用生成验证技能、对测试很少覆盖的性质进行形式化验证、发起 PR，以及推动它达到可合并状态。

验证通常是代理工作中最慢的一步，因为它往往要等人来处理。让代理自己有能力完成验证，你就不再是瓶颈。跳过验证，跑再多代理也只会给你堆出更多未经验证、等着你审查的改动。

本页中的技能可以通过自然语言说出技能名称来调用，或在支持斜杠命令的宿主环境中使用 `/name` 简写。

![A prototype plane flies a real test course while she times it with a stopwatch and robots film and checklist the run; the terminal reads verify: pass, evidence: captured.](../../guide/images/verification.jpg)

## 在一开始就说明完成条件

在第一条提示词里就说明白什么叫“完成”，措辞合适即可：

```text
use the tomato-mode skill: add json output to this command. text output stays byte-identical, the json parses, both run against the sample project. show me the evidence.
```

这样，代理手里就有了三项可以执行的检查，而不是一个需要去揣摩的感觉。回复返回时，应该附上确切的命令和输出。如果某项检查无法运行，好的回复会写明“无法确定（inconclusive）”。没有证据却信誓旦旦的回复是危险信号。

让检查方式匹配改动类型：

- CLI 改动要运行真实命令。
- UI 改动要在运行中的应用里实际走一遍改动的流程。当必须与参考界面做到像素级一致时，[视觉一致性 playbook](../../../skills/tomato-mode/playbooks/visual-parity.md)会将截图与固定的基线做对比，而不是靠肉眼判断。
- 解析器或数据迁移要重放已保存的输入。
- 性能改动要对比优化前后的性能剖析。
- 存储改动要把写入的值重新读出来核对。

要求以你可以亲自检查的产物的形式提供证据：先是失败的测试、再是通过的测试，前后对比视频，调用轨迹（trace），截图。如果修复已经合并，要求在 main 分支上再跑一遍同样的检查。产物胜过听起来合理的解释，因为你可以直接质疑产物，而不必重跑整个流程。

对于你不太放心的小 diff，[`blast-radius`](../../../skills/blast-radius/SKILL.md) 技能能找出它可能在别处引发的问题。它会找出让这次改动保持安全的那一个关键事实，并通过运行代码来证明这个事实，而不是靠口头论证。

## 用 `/benchmark-checklist` 核查测得的数字

前后对比的数字是最容易在不经意间测错的证据。缓存已预热、一边用的是调试构建（debug build），或者计时区间内根本没有执行实际工作，每一种情况都能制造出看似漂亮的提速。在报告或采信某个数字之前，先请出这个技能：

```text
use the benchmark-checklist skill to vet the export speedup before it goes in the pr
```

[`benchmark-checklist`](../../../skills/benchmark-checklist/SKILL.md) 技能会问七个问题，并要求每个问题都有运行证据支撑：

1. 是什么限制了这项指标，为什么没有翻倍？
2. 每一方是否都按生产环境的调优方式运行？
3. 结果是否突破了物理极限，比如磁盘带宽或核心数？
4. 是否有任何报错或返回了错误输出？
5. 交替运行多次能否复现结果，并给出中位数和波动范围？
6. 在用户实际等待的端到端路径上，这个提升重要吗？
7. 实际工作确实发生在计时区间内吗？

核查结论会是更快、更慢、无可测量的差异，或无法确定，并附上运行次数、波动范围和性能瓶颈因素。如果说不清瓶颈因素，或者某一方未调优就运行，结论就是无法确定。`tomato-mode` 已经在性能问题 playbook 和 Hillclimb playbook 内部运行该清单，所以当你在这些流程之外做了测量，或者别人的数字好得可疑时，就该由你自己来运行它。它是 [Explain the Number 原则](../../../skills/principle-explain-the-number/SKILL.md)的实操形式。

## 创建项目验证技能

上面列表中的 UI 条目背后藏着一个现实要求：代理需要一种可以通过脚本来驱动你的应用的方法。如果项目已经有了，那很好。如果没有，调用该技能：

```text
use the create-verification-skill skill
```

[`create-verification-skill`](../../../skills/create-verification-skill/SKILL.md) 会对仓库进行调研，而不是问你。它会弄清用户接触到什么、应用如何在本地启动、可以用什么来驱动它（优先用现有测试工具，其次是浏览器自动化、PTY 或纯 HTTP）、什么证据能证明行为正确，以及能否同时并排运行两个实例。只有代码回答不了的问题，它才会问你。

它会写入 `.agents/skills/verify-<app>/`（或你宿主环境的项目技能目录），其中包含面向代理的说明文档，精确划分为 Launch（启动）、Doctor（环境诊断）、Drive（驱动）、Evidence（证据）和 Cleanup（清理）几个部分，外加为随附脚本准备的 Helpers（辅助工具）部分，以及 `features/` 下的功能地图，索引应用具备的功能以及用什么结果证明每项功能正常。该技能附带了一个[完整的功能地图示例](../../../skills/create-verification-skill/references/feature-map-example/)，包含 README 索引和每个功能一个文件（使用四个必需的二级标题）。在交付之前，生成器会端到端地完整验证一次该技能：启动、环境诊断、驱动一项功能、捕获证据、清理，然后确认证据在清理后依然保留。如果这次验证失败，就不要使用该输出。

从此以后，“在应用里验证一下”就成了任何代理在这个仓库里都能执行的一步，无需再花时间交代环境配置。当你希望以特定形式拿到证据时，在提示词中点名该验证技能：

```text
tomato-mode: build the bulk-archive action. use the verify-<app> skill to verify your changes and show me a video and screenshots as proof.
```

```text
tomato-mode: repro this with the verify-<app> skill. if it repros on main, fix it and show me a video as proof.
```

验证技能跑通之后，[`swarm`](../../../skills/swarm/SKILL.md) 可以按功能地图中的条目拆分完整验证并汇总结果。验证者群体（swarm）还能在足够大的样本量上确认性能收益，或者在 PR 发布前对应用做模糊测试（fuzzing）以排查回归。

把验证技能当作基础设施，而不是一次性用品。把它提交进仓库，让团队里的每个人和每个代理都以同样的方式驱动应用。然后[打造杠杆](../../../skills/principle-build-the-lever/SKILL.md)。当代理不断写一次性脚本来点击操作应用时，要求做一个供该技能调用的小型控制 CLI。代理能省下不少 token，每次运行也变得可重复。一个好用的代理控制 CLI 具备以下特点：

- 少量可组合的命令，每条都干实事，而不是一大堆只做简单转发的薄命令。
- 任何破坏性操作都提供 `--dry-run` 选项。
- 子命令能逐步展示功能，而不是一次性全部抛出。
- 错误信息会说明接下来该怎么做。
- 详尽的 `--help` 文本。
- 机器可读的输出，例如 JSON。

趁手把开发环境也做得可重复：预置的种子数据、测试用户，以及一条每次都能以同样方式把环境拉起来的命令。

## 让验证技能保持可靠

应用在变，功能地图也会过时。定期运行以下命令——例如放在本地定时任务（cron 或 systemd 定时器）里，或者放在运行无头（headless）代理 CLI 的定时 CI 工作流中，这样谁都不用靠脑子记：

```text
use the maintain-verification-skill skill
```

[`maintain-verification-skill`](../../../skills/maintain-verification-skill/SKILL.md) 技能会审计生成的技能：每项功能配一个只读的源码阅读器（宿主环境支持子代理时并行运行，否则串行），然后进行一次实时运行，驱动所有已映射的功能。它最终只会得到三种结果之一。`clean` 表示覆盖完整、无需发布改动。`changed` 表示会提交一个包含已证实修正的 PR，且改动严格限制在该验证技能自己的目录内。`blocked` 则会说明阻碍所在。它绝不修改产品代码。如果实时运行发现了产品回归，它会报告回归，而不是通过改文档来掩盖问题。

## 用形式化验证技能证明性质

验证技能证明的是你驱动过的路径。有些 bug 藏在没人走的路径上：两次重试重叠、锁在写入中途过期、状态变更乱序到达。测试很少触及这些情况。对于这类 bug 代价高昂的代码，运行：

```text
use the create-formal-verification-skill skill
```

[`create-formal-verification-skill`](../../../skills/create-formal-verification-skill/SKILL.md) 会从代码中挑选验证目标：代码做出的某项承诺，一旦违背就会伤害用户，而测试又很少触及导致违背的场景。它挑的是最值得验证的目标，而不是最容易验证的。你也可以指定一个领域或一个 bug，让它从这里入手：

```text
use the create-formal-verification-skill skill on the job lease and retry logic: a job must never run twice at once.
```

问题决定工具。事件是否可能以错误的顺序发生，适合用模型检测器（model checker）配合设计的小型模型来检查，任何语言下默认都用 TLA+。代码是否对所有输入都表现正确，适合直接在代码上运行的验证器。如果你的语言没有可运行的验证器，代理会如实告知，并改用生成的输入来测试真实代码，而不是用手写的函数模型代替。某个必须在任意规模下都成立的性质可能需要数学证明。代理会告诉你它选了哪个工具以及原因。

它验证一条性质，并展示这条性质在代码的错误变体上会失败，因为一个你从未见过失败的检查什么也证明不了。如果当前代码本身就违背了该性质，你会得到反例——用你代码里的概念表示的一小段步骤序列。性质本身保持原样，因此发现的问题始终是问题。除非你主动要求，否则产品代码不会改动。

它会写入一个项目本地的技能，告诉下一个代理：改动是否触及已验证代码、如何用一条命令运行检查，以及如何区分真实 bug 和建模错误。在交付之前，生成器会在一个违背该性质的临时测试改动上照该技能完整走一遍，检查必须能抓住这个问题。交接说明会写明验证了什么、用了什么工具和边界、检查发现了什么，以及它没有覆盖什么。通过检查只说明模型或边界范围内通过，不代表整个系统都没问题。

该技能还记录每项检查覆盖哪些代码，以及检查上次与代码一致时的提交。绕过该技能进行的合并和重构，可能会让检查继续通过，但它描述的代码早已不存在。在这类操作之后，运行 [`maintain-formal-verification-skill`](../../../skills/maintain-formal-verification-skill/SKILL.md) 技能。它会根据当前代码更新验证，重新运行，展示每项更新后的检查仍能失败，并告诉你每次失败究竟是验证本身出现了偏差，还是代码里的 bug。

## 用状态图展示行为

模型术语给出的反例能让你信服。而对行为负责的 PM 或设计师需要看到用他们的语言表达的结果。运行：

```text
use the statechart skill: what does the user see when they edit a note offline?
```

[`statechart`](../../../skills/statechart/SKILL.md) 会根据 TLA+ 模型生成用户所见界面的 Mermaid 状态图，因此图和被检查的模型不会脱节。读者的规则（“离线时你绝不会看到已同步状态”）会变成不变量（invariant）。图会标出每个违反规则的状态，报告则用读者的语言给出到达该状态的最短路径。在交付前，代理会在真实代码中复现每条 bug 路径，这样建模错误就不会被当成 bug 呈现给读者。它还会把 Lean 4 证明编译成引理依赖流程图和证明树，标出未证明的缺口、失败的步骤、原生代码以及自定义公理。

## 发起 PR

```text
tomato-mode: open the pr. small ordered commits, evidence in the description.
```

[发起 PR playbook](../../../skills/tomato-mode/playbooks/opening-a-pr.md)在工作树（worktree）中工作，将工作变基整理为一组有顺序、可独立落地的小提交，清理 diff，写一份一分钟就能看完的简报作为 PR 正文，并将 PR 以就绪（ready）状态发起（使用 `gh` 或你仓库所用代码托管平台的 CLI/API）。堆叠式后续 PR 胜过不断膨胀的单分支。

## 用 Babysit 将 PR 推进到可合并状态

PR 一发起就会立刻开始积攒阻碍：检查失败、评审留言、主干分支前进。把这些琐碎事务交给 [Babysit playbook](../../../skills/tomato-mode/playbooks/babysit.md)：

```text
tomato-mode: babysit this pr. get it green.
```

Babysit 用 `gh` 盯着 PR（通过 `gh pr checks` 查看检查状态、通过 `gh api` 查看评审讨论，或使用你代码托管平台的 CLI/API），并按顺序处理阻碍：先解决冲突，再处理评审讨论，最后看 CI。来自真人和自动化 PR 评审机器人的讨论，都会以同样的审慎态度来甄别。Babysit 绝不会擅自变基（rebase）或强制推送（force-push）。遇到冲突或基线过旧，它会把需要变基的分支带回给你。确实成立的问题会得到修复；无意义的意见会被驳回，并把反驳证据发到对应讨论下。如果你只想知道进度，问得简短一些，Babysit 会直接回答而不启动循环：

```text
tomato-mode: check on pr 123. anything outstanding?
```

Babysit 在达到可合并状态（merge-ready）时停止。它绝不合并，即使一切全绿也不合并，因为合并是另一个层面的决定。如果需要在有超时限制的有限循环里等待检查完成，可以搭配 [`loop`](../../../skills/loop/SKILL.md) 技能一起使用。

## 用 Shipping 落地整个 PR 栈

全绿不等于安全。当你准备落地时，直接说明：

```text
tomato-mode: land the stack.
```

[Shipping playbook](../../../skills/tomato-mode/playbooks/shipping.md)在触发任何落地操作之前，会先独立验证每个 PR。每个 PR 派一个全新的代理实际运行以证明行为正确，评判改动的代理绝不参与编写该改动。然后 Shipping 只落地从底部开始连续已验证的一段 PR，逐个通过 GitHub（`gh`）或你的代码托管平台工具合并，并报告打断链条的第一个 PR。如果某个已验证的 PR 位于未验证的 PR 之上，它必须等待，因为合并它会把底下那个缺口一起带进去。

下一篇：[在你睡觉时运行任务](07-overnight.md)。
