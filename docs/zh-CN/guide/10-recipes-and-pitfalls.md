# 实用配方与常见坑

[English](../../guide/10-recipes-and-pitfalls.md) | [简体中文](10-recipes-and-pitfalls.md)

这里先给出值得直接复制的提示词，再列出人人都会犯一次的错误。把里面的路径和完成条件换成你自己的。这些配方的措辞刻意保持随意——实际敲字时就是这样，而且技能完全读得懂意图。

下面的每条提示词都用平实的语言点明技能名称，因此在任何代理宿主环境中都能用。在支持将技能暴露为斜杠命令的宿主环境中，`/name` 斜杠简写也同样可用。

![一位女士正在品尝做好的菜肴，机器人则照着菜谱盒做菜，操作台上方的卡片写着 /how、/tdd 和 /loop。](../../guide/images/recipes.jpg)

## 理解陌生的子系统

```text
use the how skill first to understand how this initialization works. then use the why skill to figure out why it broke recently.
```

先弄清机制，再看历史。每个技能的报告都会告诉你它检索了哪些来源，让你知道答案依据的是什么。

## 动代码之前先复述嘈杂的问题报告

```text
tomato-mode: read this thread. restate the underlying issue in your own words, in plain english. don't change any code yet.
```

理解上的偏差会在复述中暴露出来，纠正只需一条消息的成本。在代理说出它自己的理解之前，先把你自己的猜想留在心里。[`in-your-own-words`](../../../skills/in-your-own-words/SKILL.md) 技能只要求复述，不走任何操作手册。

## 发送前打磨提示词

```text
use the sharpen skill: write the onboarding doc for the new billing service.
```

代理会指出专家会做而你没要求的事、专家会从哪些原始材料入手、他们的方法和工具，以及用来验证结果是否正确的外部检查。它会把你的提示词改写后交还给你，要求涵盖这些内容，而它自己不会去执行任务。读一遍觉得没问题，就把改写后的版本发出去。

## 选定方案前先做原型

```text
tomato-mode: prototype a few options for the settings layout. put them behind a switcher and send me screenshots of each.
```

你要从能跑起来的东西里挑，而不是从描述里挑。一路上遇到的布局和时序问题，代理会自己回答。

## 把敲定的设计变成计划

```text
tomato-mode: turn this design into a plan. small verifiable PRs, each with its own proof.
```

一定要等设计定下来之后再提这个要求。计划本身就是交付物，并且会点名后续用来执行它的操作手册。

## 为设计征求第二意见

```text
use the arena skill for a second opinion on this thread and our approach
```

你当前的设计会成为几个候选方案之一，综合结论会告诉你评审团是找到了更好的方案，还是确认了你现有的方案可行。相比于一个改起来代价高昂的设计，这点成本微不足道。

## 并行检查相互独立的分片

```text
use the swarm skill: check every package under packages/ against its check.sh. one worker per package. one report.
```

每个工作代理（worker）在各自的工作树或目录中负责一个包。父代理等待所有分片完成，返回一份 `PASS`、`ISSUES` 或 `BLOCKED` 报告，而不是直接倾倒各工作代理的原始输出。

## 以挑剔的眼光评审分支

```text
use the interrogate skill: the whole branch, but skeptically. don't change anything yet. no nitpicks unless it's an actual bug or regression in behavior.
```

这些限定词起着实实在在的作用。“don't change anything yet”保证它只读不改；而限制吹毛求疵的规则预先过滤掉了噪音，让经过核实的发现值得你花时间看。

## 通过失败测试修复 bug

```text
tomato-mode: repro the duplicate write first. if there's a cheap test path, use the tdd skill. then fix and rerun.
```

“if there's a cheap test path”（如果有低成本的测试路径）这句话很关键。硬要通过脆弱的 mock 把测试塞进去，能证明的东西还不如直接跑真实命令，而操作手册允许它直说这一点。

## 复现问题报告并用证据修复

```text
tomato-mode: repro this with the verify-<app> skill. if it repros on main, fix it and show me a video as proof.
```

“if it repros on main”让任务在 bug 已经不存在时可以提前结束。视频让你在阅读 diff 之前就能检查修复效果。

## 证明测试很难覆盖的性质

```text
use the create-formal-verification-skill skill on the retry queue: a message must never be delivered twice.
```

你会得到一个在规定范围内对所有情况都成立的性质验证；如果代码已经违反了该性质，会得到一个用你代码中的概念表达的反向样例（counterexample）；还会得到一个项目技能，下一个代理在修改这部分代码时都能运行它。

## 发布数字之前先审查它

```text
use the benchmark-checklist skill to vet this 40% speedup before it goes in the pr description
```

你会得到更快、更慢、没有可测量的差异，还是无法下结论的判定，并附带运行次数、波动范围和限制这个数字的因素。

## 不再手动纠正同一个错误

```text
use the correct skill: agents keep adding new config flags without registering them in the schema
```

修复会以架构、类型、lint 或测试的形式落到仓库里，让下一个代理无法再犯这个错误。

## 只问怎么做，不启动执行

```text
how do i keep tomato-mode active across a long task?
```

你会得到一个答案、一条可以发送的提示词，以及指向本地源文件的链接。在你发出那条提示词之前，什么都不会运行。

## 离开时让任务运行保持诚实

```text
tomato-mode: im going to bed. use the loop skill with stop condition "npm test exits 0" until it passes or 4 hours pass. keep a decision log i can audit in the morning.
```

完整的约定见[通宵运行页面](07-overnight.md)。当任务和完成条件已经在对话里明确时，简写形式就能生效。

## 把跑偏的任务拉回正轨

引导提示词只需一行：

```text
i said the goal is to repro. i did not ask for a fix yet.
```

```text
apply prove it works. show me the real output, not the build log.
```

```text
use the unslop skill on that, no emdashes
```

你很少需要说更多话，只需要说对那个名字，而[原则页面](08-principles.md)就是这份词汇表。

## 让人话回答回复

```text
use the bro skill
```

提示词就这么一句。[`bro`](../../../skills/bro/SKILL.md) 技能会把上一条消息用人对人说话的口吻重新讲一遍，没有行话，篇幅更短。当一条回复技术上很详尽、你却仍然没看懂它在说什么时，就用它。

## 追平挂着的对话进度

```text
use the ketchup skill
```

[`ketchup`](../../../skills/ketchup/SKILL.md) 技能用平实的语言告诉你自你上次发消息以来发生了什么变化，然后列出每一个在等你拍板的决定，附上它的倾向选择、依据和风险。在汇报期间它不会改动任何东西。

如果想用看的来追进度，运行 [`ketchup-video`](../../../skills/ketchup-video/SKILL.md) 技能。它会用一段带字幕的短幻灯片视频展示发生了什么，并在视频下方用文字列出在等你拍板的各项决定。

## 常见坑

- **在提示词里罗列技能顺序。**“use architect then arena then interrogate”打乱了操作手册原本安排好的步骤顺序。说清楚目标和约束即可，只有需要覆盖默认行为时才点名某个技能。
- **完成条件含糊不清。**“make it better”让 [`loop`](../../../skills/loop/SKILL.md) 技能无从检查。给出一个能通过或失败的命令或产物，再加上截止时间或最大迭代次数。
- **一上来就抛出你对原因的猜测。**代理会去你指的地方找。让它先复述问题，然后再分享你的直觉。
- **直接接受第一个设计。**单次尝试会把模型想到的第一个形态锁死。要求给出原型或调用 `architect`，再根据证据做选择。
- **打磨没有代码支撑的空泛计划。**对没有代码支撑的计划做对抗性评审，只会臆想出永远不会发生的风险。先用原型把悬而未决的问题定下来，再评审实际构建出来的东西。
- **多个并行代理共用一个工作树。**它们会互相覆盖，没人分得清哪个代理改了什么。指定一个基准提交并写明“每次尝试一个独立工作树”，非 git 产物则分开输出目录。
- **还没验证循环可靠就让它跑循环。**无法验证自身工作的循环，只会让未经检查的工作做得更快。先把验证技能跑通。
- **轻信未经审查的数字。**热缓存或跳过的代码路径都能伪造加速效果。在数字发出去之前先跑 `benchmark-checklist`。
- **手动纠正同一个错误。**在聊天里纠正一次只管用一次。`correct` 修复的是仓库本身，让之后的运行都不再重犯。
- **拿 `arena` 来做覆盖检查。**`arena` 用同一个设计或代码简报跑多次，然后选一个基础方案并嫁接最好的部分；`swarm` 则切分任务分片或指定的竞态分支（race arms），并汇总成一份报告。
- **照单全收所有评审评论。**人类评审者和自动评审机器人都会把真正有价值的发现和噪音塞进同一个列表。`interrogate` 只保留重跑能证实的发现，并列出它丢弃了什么以及原因，你也可以按自己的判断推翻。PR 值守（PR babysitting）会通过 `gh` 或你的代码托管平台 CLI 检查来自人和机器人的评审讨论串。
- **在模型配置里编造模型 slug。**在 `.tomato/models.md` 或 `~/.config/tomato/models.md` 中，使用 `inherit`（或旧版的 `inherit-parent` / `auto`）来省略 `model`、沿用会话模型；或者填写你的宿主代理子任务工具报告为有效的确切模型 ID。各角色说明见[初始设置](01-setup.md)。
- **看到构建变绿就报告成功。**构建只证明编译通过。要求提供真实的命令、流程、存储值或性能剖析（profile）结果，并期望回复里附上证据。
- **徒手编写 `SKILL.md`。**使用 [`create-skill`](../../../skills/create-skill/SKILL.md) 技能及其自带校验器，或者使用[编写或修改技能手册](../../../skills/tomato-mode/playbooks/authoring-a-skill.md)，确保 frontmatter 校验和相对链接检查都会执行。

指南到这里就结束了。如果你是一路跳着读过来的，回到[初始设置](01-setup.md)并跑一个真实任务。习惯是在使用中养成的，而不是靠阅读。

返回[指南索引](README.md)。
