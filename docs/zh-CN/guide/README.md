# tomato 指南

[English](../../guide/README.md) | [简体中文](README.md)

当你不再事无巨细地微观管理代理时，tomato 的效果最好。你只需描述自己想要什么，以及如何判断工作已经完成。**tomato-mode** 技能会挑选 `playbook`，在步骤需要时调用其他技能，并向你展示证据。本指南通过贴近实际的提示词教你养成这个习惯。

**如何调用技能：** 本指南中的每个技能都可以在任意代理宿主中用自然语言直呼其名来调用——例如 `use the tomato-mode skill: ...` 或 `tomato-mode: ...`。在代码块中，`/name` 是在将技能暴露为斜杠命令的宿主上使用的斜杠简写；它始终是可选的。当代理在内部路由到另一个技能时，如果技能列表中有该技能，它会使用宿主的技能加载机制；否则会直接读取该技能的 `SKILL.md` 并遵照执行。本指南中的所有链接都指向本仓库内的本地文件，它们也是权威版本。

你将学到以下内容：

1. [安装并设置 tomato](01-setup.md)。安装技能并挑选模型。
2. [通过 `tomato-mode` 分派工作](02-tomato-mode.md)。给它一个目标，看它挑选 `playbook`。
3. [理解代码](03-understand.md)。先做只读调查，再在动手修改前使用 `how`、`why`、`teach` 和 `recall`。
4. [设计改动](04-design.md)。在代码定型之前，使用 `architect`、`arena`、`swarm`、`interrogate`、原型和计划。
5. [构建与清理改动](05-build-and-clean.md)。构建类 `playbook`、`tdd`、`unslop` 和 `no-comments`。
6. [验证并交付](06-verify-and-ship.md)。在真实应用上证明行为，对测试难以覆盖的部分做形式化验证，用 `benchmark-checklist` 核查数字，然后开一个聚焦的 PR 并推进到可合并状态。
7. [在你睡觉时运行任务](07-overnight.md)。先建立信任再跑循环、通宵运行任务契约、可审计的决策日志，以及协调多条工作流和定时计划。
8. [用原则名称引导代理](08-principles.md)。这 24 个名称能在任务中途扭转代理的方向。
9. [打造你自己的用法](09-make-it-yours.md)。你自己的 mode 技能、用于纠正重复错误的 `correct`，以及如何测试技能修改。
10. [实用配方与常见坑](10-recipes-and-pitfalls.md)。可直接复制的提示词，以及应当避开的错误。

第一次阅读时，请按顺序阅读各页。之后，每一页都可以独立查阅。

当你卡住，或者拿不准哪个技能合适时，可以查看仓库 `README.md` 中的技能表格，或者用自然语言问你的代理：

```text
which skill should i use to review this branch?
```

当你想先审阅答案和提示词再动手时，可以直接要求代理只给出建议而不立即执行，因为一次 tomato 运行会消耗真实的 token。

## 如果你只记住一件事

用你自己的话，给代理一个目标和一个检验方法：

```text
use the tomato-mode skill: the export writes duplicate rows when a retry lands mid-run. repro first, then fix and verify.
```

你不需要点名某个 `playbook` 或列出技能清单。“先复现”（"repro first"）和一个可检验的结果，就是 `tomato-mode` 所需的全部路由信号。它会匹配 Bug fix `playbook`，把步骤复制到待办列表（或 Markdown 清单）中，并在每一步触发时调用合适的技能。

下一页：[安装并设置 tomato](01-setup.md)。
