# 在你睡觉时运行任务

[English](../../guide/07-overnight.md) | [简体中文](07-overnight.md)

前面所有铺垫的回报就在这一步。一个你信得过、能验证自己工作的代理，就是一个你可以放手让它独自处理艰巨任务的代理。让这件事安全的不是什么美好的愿望，而是可检验的完成条件、隔离的工作树（worktree），以及一份你早上会审查的决策日志。

![She waves goodnight from the door while robots keep the factory running, one updating a DECISION LOG wall board under a BUILD LOOP ACTIVE sign.](../../guide/images/overnight.jpg)

## 在启动循环之前先赢得信任

你不信任的循环只会更快地生产出未经验证的成果，而且混乱会随着每次迭代不断累积。在放手让它自己跑之前，先确认它确实值得信任：

- 你亲手做过一次这个任务，或者看着代理做过一次，所以你知道好的结果长什么样。
- 代理拥有你自己会用的工具和信号：验证技能、性能分析器、日志。
- 每个阶段都能证明自己的工作，并在成果不达标时叫停整条流水线。
- 你审查过过去的运行记录，把反复出现的失败转化成了工具、技能或检查。

这四条全部满足之后，再让循环自主运行。在那之前，在你盯着的时候运行它。

## 过夜任务契约

一份好的交接包含目标、完成条件、权限、停止预算和兜底退路。它不需要很长：

```text
use the tomato-mode skill: im going to bed. migrate every caller to the new parser in a fresh worktree off <base>.
done means zero old callers, all parser fixtures pass, old api deleted.
keep a decision log. don't ask me before committing.
use the loop skill with stop condition "<exact check command> exits 0" until it passes or <deadline> is reached.
if you're truly stuck after a few hours, stop and write up why.
```

逐行看看这些话分别起什么作用：

- “im going to bed”告诉代理，对于可逆的决定直接继续推进，不要为常规问题停下来等你。不可逆操作（合并、删除数据、强制推送）仍然需要你事先明确授权，否则保持不动直到早上。
- “done means...”把目标变成可证伪的条件——**loop** 技能每次迭代都能运行这些检查。
- “fresh worktree off `<base>`”让这次运行不会撞上你手头打开的其他任何工作。
- “don't ask me before committing”预先回答了提交权限的问题，免得代理卡在这里等你。
- [`loop`](../../../skills/loop/SKILL.md) 技能会反复执行任务，直到条件通过或预算/截止时间耗尽。宿主环境提供事件唤醒或定时任务机制时，它会优先使用，否则以带休眠的有限轮询运行，而不是空转忙等。[自主运行 playbook](../../../skills/tomato-mode/playbooks/autonomous-run.md)利用它在事件触发或心跳时重新检查完成条件。
- 兜底退路让它在真正走入死胡同时停下来并写清原因，这总比让它花八个小时花式曲解目标要强。

因为你会在离开后审查这项工作，`tomato-mode` 会把它交给 [`figure-it-out`](../../../skills/figure-it-out/SKILL.md) 技能处理，该技能会在写任何代码之前设计好运行的各个阶段，并把决策日志接入流程。

如果想主动叫停一次运行，告诉代理暂停，或者告诉它你即将离线或重启代理会话。[安全暂停 playbook](../../../skills/tomato-mode/playbooks/pause-safely.md)会完成或撤回当前步骤，提交一个进行中（work-in-progress）的检查点，并写下恢复说明。新的会话通过 Session pickup playbook 依据这份说明接着干活。说“继续干”绝不会触发暂停。

## 循环整夜在做什么

```mermaid
flowchart TD
    A[Check the finish condition] --> B[Make the smallest justified change]
    B --> C[Verify against the real artifact]
    C --> D{Progress?}
    D -->|Yes| E[Commit]
    D -->|No| F[Discard]
    E --> G[Log one decision row]
    F --> G
    G --> A
```

每次迭代只做一次改动、一次检查、记一行日志。没有带来改进的改动会被丢弃，不会留着碰运气。进入平台期意味着换方向，而不是停下，完成条件也绝不会被悄悄放宽来假装胜利。

## 晨间审查

[`show-me-your-work`](../../../skills/show-me-your-work/SKILL.md) 技能让整次运行变得可审查。每一行记录时间、阶段、决定、理由、证据指针和结果，保存在 `decisions.tsv`（当多个运行共享目录时则为 `.audit/<task-slug>.tsv`）这个 TSV 文件中。默认只留在本地。当任务足够有野心、评审者需要这份轨迹才能信任结果时，把它提交进仓库。

回来后，让它用审查视图汇报这次运行：

```text
use the show-me-your-work skill: catch me up on what you did last night
```

在技能给出总结之前，它会派生一个全新的评审子代理阅读这份轨迹和现有的会话记录（不支持子代理时则进行单独的一轮评审），回复末尾会带一个 Attention（重点关注）部分，列出值得你仔细查看的地方。先读这一部分，再顺着它指的地方看日志行。你审查的是决定，而不是把整晚的过程重读一遍。

如果只是想知道进度而不是做审查，在跑过该工作的聊天会话里运行 [`ketchup`](../../../skills/ketchup/SKILL.md) 技能。它只读不改，用平实的语言告诉你自你上一条消息以来发生了什么变化，并附上工作中产出的截图和小图表。然后它会列出每一件等着你拍板的事，比如合并、审批或在几个方案中做选择，并给出它的建议、证据和风险，让你只看回复就能做决定。

## 当夜里排满的是队列而不是单个任务

上面的契约驱动的是单个任务到达单个完成条件。有些夜晚要处理的任务更多：一个由互不依赖的改动组成的队列，或者一整个大型项目。两个 playbook 加一个技能可以把同样的信任放大到这种规模。

当你事先授权合并时，[Autopilot-full](../../../skills/tomato-mode/playbooks/autopilot-full.md) 会把一个互不依赖的 PR 队列一路推进到全部合并。每个 PR 由一个负责代理全权跟进，从开发一直带到合并，且负责代理不能凭自己的判断合并。一个全新的验证者群体（swarm）会检查负责代理给出的代码就绪（code-ready）提交头。后续的变基或小修只需一个新验证者复核，只有新行为或大规模新 diff 才会再次召集完整的验证者群体。只有对最终合并补丁给出干净结论的验证，才能授权合并：

```text
tomato-mode: full autopilot on this queue. each item is independent. i authorize merging clean PRs by morning.
```

[Autopilot-stack](../../../skills/tomato-mode/playbooks/autopilot-stack.md) 就是不合并版本的 Autopilot-full。早上醒来时，你会看到一批已验证的 PR，各自附带验证结论，由你自己审查和落地。PR 只会堆叠在它实际依赖的 PR 之上。如果你希望任何东西合并前都先过自己的眼，选它而不是 Autopilot-full：

```text
tomato-mode: autopilot these five changes, but don't merge. i'll land them in the morning.
```

一整个大型项目，比如跨多个包的迁移，没有专属 playbook。`tomato-mode` 会把大型或跨领域的工作路由给 [`figure-it-out`](../../../skills/figure-it-out/SKILL.md) 技能，由它为项目设计一次严谨的完整运行：

```text
tomato-mode: migrate every package to the new store. own it until each one is converted and verified. i'll check in twice a day.
```

## 并行运行多个项目

要同时推进多条工作线，可以在你的机器上运行一个长期驻留的协调者会话（或者放在持久化的服务器/tmux 会话里，这样合上笔记本盖子也不会中断它），由它指挥子代理，自己绝不改代码。每个工作者（worker）在指定的基础提交和分支上拥有自己的 `git worktree`，并在这台机器上本地工作。给协调者的提示词以 `tomato-mode` 技能开头，它的工作者就会遵循各 playbook。它启动的每个工作者都会先阅读 [`worker.md`](../../../skills/tomato-mode/worker.md)——工作者启动指令的第一行就是 `Read <absolute-path-to-tomato-mode-folder>/worker.md before anything else.`——这样工作者会守住启动指令的标准，自己决定可逆的事项而不是来问你，并发起可直接评审的 PR。

几个有用的习惯：

- 给每一块工作（比如某个功能、一次迁移、一轮性能攻坚或技术债清理）各自的协调者会话或运行目录。只要 CPU、内存和端口够用，几个就可以并排跑。
- 通过仓库共享上下文：已提交的计划、决策日志（`decisions.tsv`）、issue 链接和分支名，即使会话记录不互通，它们也能在会话之间顺畅传递。
- 每个 PR 合并前都配一个验证者群体，并让 Autopilot-stack 或 Autopilot-full 来推进队列。
- 要求协调者给出有数据支撑的计划，并让它先用原型验证未决问题，再来找你。

一条提示词就能承载一整个大型项目，从调研一直跑到执行：

```text
tomato-mode: refactor this repo so its architecture is more agent friendly. use the correct and architect skills on past commits and review comments to find the mistakes agents make most here. use the recall skill for context from past sessions. answer open questions with prototypes instead of asking me. come back with a plan backed by real data. once i approve it, run it with autopilot-stack or autopilot-full, and ask me which.
```

## 让循环自动启动

上面每一个循环都还等着你手动启动。定时或事件驱动的运行器可以省去这一步：在具备凭据的机器或运行器上配置 cron 条目、systemd 定时器或 CI 定时工作流，用有边界的提示词和停止条件调用无头代理 CLI。软件维护可以拆成很适合这种方式的阶段：分类报告、复现、修复、验证修复。两条规则让这样的流水线保持可信：

- 每个阶段都能叫停流水线。分类阶段可以判定报告描述的是预期行为，复现阶段可能无法复现，修复者可能判断改动风险太大。这些结果每一种都有价值，因为它们阻止了糟糕的工作流入下一阶段——在那里返工代价更高。
- 每个阶段都移交证据。复现阶段附上异常状态的截图和视频，修复阶段附上前后对比证据。这样人类在看一行代码之前，就能先确认代理修对了地方。

**常见误区：** 时长不是完成条件。“在这上面干 4 个小时”让代理没有任何可检查的标准，早上你只会收获四个小时的忙碌，而不是结果。给 **loop** 技能一个能通过或失败的条件，再配一个截止时间。

下一篇：[用原则名称来引导](08-principles.md)。
