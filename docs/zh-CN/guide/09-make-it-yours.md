# 打造你自己的模式

[English](../../guide/09-make-it-yours.md) | [简体中文](09-make-it-yours.md)

`tomato-mode` 只是一个人的工作风格。它底层的操作手册（playbook）、路由和模型角色同样适用于你的风格。本页介绍如何生成个人模式技能、从一次会话中捕获经验、修复仓库让代理不再重复犯错、精简面向代理的文本、编写专注的技能，以及在信任一项技能改动之前先测试它。

起步规模要比你想象的小。第一天你不需要很多技能。用平实的语言下提示词，观察代理在哪里失败，当同一种失败出现两次时，再添加一个技能或一项检查。

在支持将技能暴露为斜杠命令的宿主环境中，下文提到的技能既可以用自然语言点名调用（例如 `use the automate-me skill`），也可以用 `/name` 斜杠简写调用。

## 用 `automate-me` 生成你自己的模式

```text
use the automate-me skill
```

[`automate-me`](../../../skills/automate-me/SKILL.md) 从你的工作风格和证据出发。当宿主环境能访问会话历史，或者你提供了会话导出文件时，它会挖掘当前工作区最近的会话（外加提交、PR 和评审评论的共享记录），找出你在回复、委派、验证、代码、文字和流程上反复出现的偏好。当无法获取会话记录时，它会如实说明，并依靠共享记录和你的回答。接着，它会询问哪些模式真正代表你，通过附带的 [`create-skill`](../../../skills/create-skill/SKILL.md) 技能起草 `.agents/skills/<your-handle>-mode/SKILL.md`（个人技能则放在 `~/.agents/skills/<your-handle>-mode/`），用 [`unslop`](../../../skills/unslop/SKILL.md) 技能处理草稿，校验 frontmatter 和相对链接，并从工作树（worktree）发起一个 PR，方便你像评审其他改动一样评审它。

当你的习惯发生变化时，随时再运行一次：

```text
use the automate-me skill: update my mode skill with everything since its last edit
```

更新模式只会挖掘自该技能上次修改以来的证据。它保留你没有推翻的规则，根据新证据修订规则，只为新模式增加小节。

## 用 `reflect` 捕获会话经验

在刚从一项任务中学到东西之后，立即运行：

```text
use the reflect skill: that took way too long. capture what we learned so the next run doesn't repeat it.
```

[`reflect`](../../../skills/reflect/SKILL.md) 会回顾对话（如果有会话记录文件，也会一并查看），只保留那些会改变未来代理行为的教训，并把建议分类为 `Accepted`（已接受）、`Rejected`（已拒绝）和 `Backlog`（待办）。在任何技能改动之前，它都会等待你的批准。只有当一条建议会改变未来的决策时才批准它。一次奇怪的会话只是个例，不是规律。如果技能位于插件缓存或只读安装目录中，它会先把技能复制到 `.agents/skills/` 或 `~/.agents/skills/`，再在那里编辑。

## 用 `/correct` 修复环境

当你一次又一次地纠正代理犯同一个错误时，修复应该落在仓库里，而不是你的下一条提示词里。按约束力的强弱对以下选项排序：

1. 用架构或更好的数据结构让这个错误不可能发生。
2. 用类型、lint 或 CI 检查拦截它，并让报错信息指明修复方法。
3. 用测试捕获它。
4. 写进 `AGENTS.md`。代理跳过规则时不会有什么东西报错，所以这一条排在最后。

人工评审不在这个列表里。如果一位评审者必须在每个 PR 里揪出同一个错误，那正是我们要消除的问题。[`correct`](../../../skills/correct/SKILL.md) 技能负责完成这项工作：

```text
use the correct skill: agents keep calling the database client directly instead of going through the repository layer
```

它会阅读最近的提交、回退、评审评论以及解释临时绕过的注释，然后把错误归类。一类错误出现过两次才算成立。它针对最高频的几类错误逐一提交修复，每次一个提交，并采用能解决该问题的最高层级手段，同时证明每个新检查确实会在过去真实发生过的错误上失败。它还会在 `AGENTS.md` 中维护一张表格，把每条规则和强制执行它的机制配对，这样没有任何机制强制的规则就会暴露为重复问题。回复中会列出每一类错误及其证据、所选层级，以及为什么没用更高层级的原因。

不带参数运行它，它会自己从历史记录中找出这些类别。`reflect` 和 `correct` 分工明确：`reflect` 从一次会话中改进技能，`correct` 修改仓库让某一类错误不再复发。如果修复手段是新增边界，可以搭配 `architect` 使用。[并行运行多个项目](07-overnight.md#并行运行多个项目) 中有一个能在整个仓库同时完成这两件事的提示词。

## 用 `no-prose` 精简面向代理的文本

```text
use the no-prose skill
```

[`no-prose`](../../../skills/no-prose/SKILL.md) 技能会审计范围内的非结构化、面向代理的 Markdown 文本（`AGENTS.md`、其他代理说明文档、`.agents/skills/**` 以及架构文档），把可以用机器强制执行的论断编码成代码、类型、lint 或测试，并删除代码或现有检查已经强制的论断。如果有文本留存下来，它会按照[评估手册（Eval playbook）](../../../skills/tomato-mode/playbooks/eval.md) 运行三组盲测消融（3-arm blinded ablation），删除任何达不到预先设定的精简门槛的文字。

`correct` 和 `no-prose` 分工明确：`correct` 从反复出现的代理错误出发，把修复手段编码固化；`no-prose` 自上而下审计现有的文档、规则和技能，删掉在盲测消融中表现不佳的文本。

## 编写专注的技能

当你已经清楚想沉淀的工作流时，可以直接调用 [`create-skill`](../../../skills/create-skill/SKILL.md) 技能，或者让 `tomato-mode` 走编写工作流：

```text
use the create-skill skill: write a skill for verifying database migrations in this repo
```

`create-skill` 技能会编写可移植的 `SKILL.md` frontmatter（`name` 与文件夹同名，`description` 是安全的 YAML 标量），并在 `references/`、`scripts/` 和 `assets/` 下生成渐进式披露（progressive disclosure）文件。它会用自带的校验器检查结果：

```sh
node /path/to/skills/create-skill/scripts/validate-skill.mjs .agents/skills/<skill-name>
```

让 `tomato-mode` 编写技能会匹配[编写或修改技能手册（Authoring or modifying a skill playbook）](../../../skills/tomato-mode/playbooks/authoring-a-skill.md)，后者使用 `create-skill` 并通过“发起 PR（Opening a PR）”手册把成果交付出去。面向代理的文字比面向人的文字门槛更高，因为一句没有帮助的话会变成未来某个代理会照做的指令。

有两类特殊情况各有专门的生成器。必须驱动你的应用并证明行为的技能属于验证技能，请改用 [`create-verification-skill`](../../../skills/create-verification-skill/SKILL.md) 和 [`maintain-verification-skill`](../../../skills/maintain-verification-skill/SKILL.md) 技能。用模型检查器（model checker）、形式化证明或其他验证器检查代码性质的技能属于形式化验证技能，请使用 [`create-formal-verification-skill`](../../../skills/create-formal-verification-skill/SKILL.md) 和 [`maintain-formal-verification-skill`](../../../skills/maintain-formal-verification-skill/SKILL.md) 技能。[验证与交付](06-verify-and-ship.md#用形式化验证技能证明性质) 同时介绍了这两类技能。

## 用 `technical-writing` 按标准撰写文档

你交付的文字不只是技能。对于文档、RFC、readme、PR 描述和提交信息：

```text
use the technical-writing skill: review the readme changes
```

[`technical-writing`](../../../skills/technical-writing/SKILL.md) 技能应用一套分层标准，目标是让疲惫的工程师第一遍读就能懂。它先选定文档类型（教程、操作指南、参考文档或原理讲解），然后逐句打磨：谁做什么、一句一个意思、不存在两种读法。可以用它评审你或代理刚写好的内容，也可以在要求写文档时一开始就点名它。

## 盲测技能改动

一次技能编辑会影响之后的每一次会话，所以要像做实验一样测试它。采用别人的技能时也一样：在决定保留之前，先验证它确实让你的工作做得更好。

```text
use the tomato-mode skill: run the eval playbook on this skill change. same task for both variants, candidates stay blind.
```

当一个技能总是漏掉某些要点，而你知道它应该怎么做时，可以在同一个任务里边改边测：

```text
tomato-mode: update the review skill so it flags missing migrations, and eval the change.
```

一开始就要求评估能让改动保持诚实。基于一次糟糕会话写出来的修复容易过拟合那一次会话，改得多了技能就会逐渐偏离。评估能在漂移发布出去之前把它抓住。

[评估手册（Eval playbook）](../../../skills/tomato-mode/playbooks/eval.md) 围绕一种失效模式设计：观察者效应（observer effect）。知道自己正在被评估的代理，行为会不一样。因此候选代理会在经过清理的目录中收到一个看起来很自然的任务，绝不会看到“eval”或“candidate”字样，也不会知道彼此的存在。一位评审（judge）用中性的标签为所有输出打分，而“是否遵循手册链路”的评分依据是每个候选代理实际读取了哪些文件，而不是它声称读了哪些。

在接受结论之前，亲自读完每一份输出。如果你不同意评审的判断，先怀疑评分标准（rubric），再怀疑自己的判断。

**常见坑：** 不要因为技能在任务中表现失常就中途去改它。放到它自己的 PR 里去修，让当前任务继续推进。和功能改动混在一起发布的技能改动，评审看不见，也没法评估。

下一篇：[实用配方与常见坑](10-recipes-and-pitfalls.md)。
