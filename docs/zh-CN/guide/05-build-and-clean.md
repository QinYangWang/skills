# 实现改动并清理 diff

[English](../../guide/05-build-and-clean.md) | [简体中文](05-build-and-clean.md)

实现类 playbook 都遵循同一套原则：你说清楚自己观察到的现象，由 playbook 来要求证据。本页介绍针对各类常见实现任务该在提示词中写什么，以及让 diff 保持可审查的清理习惯。

这里提到的所有技能都可以直接用自然语言说出技能名称来调用；`/name` 只是在支持将技能暴露为斜杠命令的宿主环境中可选的简写形式。

## 用你掌握的信息来提示每个实现 playbook

缺陷提示词说明症状，并要求先复现：

```text
tomato-mode: this command emits two records after a retry. repro first, then fix and verify.
```

功能提示词说明行为以及哪些行为不能改变：

```text
tomato-mode: add a --json flag. text output stays byte-identical. verify both forms.
```

重构提示词在调整结构之前先锁定行为：

```text
tomato-mode: move parsing into one module, zero behavior change. record the current output first and prove it's unchanged after.
```

性能提示词说明测量结果，而不是主观感受：

```text
tomato-mode: startup takes 1.8s on this fixture. trace it, fix the measured cause, show me before and after.
```

这些提示分别路由到对应的 playbook（[缺陷修复](../../../skills/tomato-mode/playbooks/bug-fix.md)、[功能开发](../../../skills/tomato-mode/playbooks/feature.md)、[重构](../../../skills/tomato-mode/playbooks/refactoring.md)、[性能问题](../../../skills/tomato-mode/playbooks/perf-issue.md)），由 playbook 补上你没有写出来的步骤：修复前先复现、实现前先明确数据结构、重构前先锁定行为、优化前先分析性能瓶颈。

如果要持续优化某一个指标，可以使用 [Hillclimb playbook](../../../skills/tomato-mode/playbooks/hillclimb.md)。给它一个指标、一个目标以及最少尝试次数的下限，它会在测量工具固定不变的前提下，每次围绕一个假设进行迭代。有效的改进会被保留，其余的全部回滚。

两个性能 playbook 都会用 [`benchmark-checklist`](../../../skills/benchmark-checklist/SKILL.md) 技能核查它们的数字。性能问题 playbook 会核查基线以及之后的每个数字，Hillclimb 则会在冻结测量工具之前对其进行核查。[验证并交付](06-verify-and-ship.md#用-benchmark-checklist-核查测得的数字)介绍了何时该由你亲自调用它。

有时你想在动手修复之前先找到原因。对于运行中的症状，比如内存泄漏、CPU 空转或界面显示异常，[运行时取证 playbook](../../../skills/tomato-mode/playbooks/runtime-forensics.md)会对正在运行的进程进行插桩。对于你已经采集好的性能剖析文件，[Trace 取证 playbook](../../../skills/tomato-mode/playbooks/trace-forensics.md)会读取该产物，并将热点函数帧映射到源代码。两者返回的都是诊断结论，而不是修复：

```text
tomato-mode: here's a cpuprofile from the slow startup. tell me where the time goes and which source lines own it. no fix yet.
```

## 用 `tdd` 先写失败的测试

当缺陷可以通过低成本的本地测试来验证时，除了技能名称外，整个提示词只需要两个词：

```text
use the tdd skill: implement
```

结合上下文，这就足够了。[`tdd`](../../../skills/tdd/SKILL.md) 会先写出因预期原因失败的最小测试，再写修复代码，然后重新运行测试。如果测试需要搭建庞大的测试框架或脆弱的模拟对象（mock），技能会如实说明，并改用最接近的可执行检查。在真实命令能提供更充分证据的地方，不要强行写测试。

## 按名称加载 TypeScript 规则

[`typescript-best-practices`](../../../skills/typescript-best-practices/SKILL.md) 技能将类型系统原则转化为具体规则：可辨识联合（discriminated union）、边界处的 `unknown`、穷尽性分支检查、由 schema 派生的类型等。当任务涉及 `.ts` 或 `.tsx` 文件时，点名该技能（`use the typescript-best-practices skill`）即可加载这些规则。

## 提交前先清理

[发起 PR playbook](../../../skills/tomato-mode/playbooks/opening-a-pr.md)会在每次提交前对 diff 运行 [`deslop`](../../../skills/deslop/SKILL.md)，而 `tomato-mode` 会对 PR 描述和提交说明应用 [`unslop`](../../../skills/unslop/SKILL.md) 技能。`deslop` 负责清除 diff 中的代码冗余（多余注释、无用的兼容分支、过度防御性的检查）。你也可以直接运行它：

```text
use the deslop skill on the diff
```

对于文字内容，`unslop` 接受一个处理目标以及你指定的额外规则：

```text
use the unslop skill on the readme changes, no emdashes
```

你会逐渐形成自己的简写习惯。像 `unslop that, tighten it` 这样简短的提示，技能也能准确理解意图。

## 用 `no-comments` 清理注释

注释需要单独过一遍，而且不能交给写这些注释的代理来处理。作者会像维护自己的观点一样维护自己的注释。所以在评审之前，把它们交给全新的视角：

```text
use the no-comments skill on the diff
```

[`no-comments`](../../../skills/no-comments/SKILL.md) 会派生一个全新的只读评审子代理（如果你的宿主环境支持子代理；否则进行单独的一轮评审），并遵循其[注释评审清单](../../../skills/no-comments/references/comment-reviewer.md)：许可证头、公共 API 的文档注释、解释代码本身无法说明之事的链接，以及由你无法改变的外部依赖所强制要求的行为都会保留；而单纯复述代码的注释会被删掉。你自己代码里令人意外的地方则得不到这种保留——注释会作为重构标记返回，`no-comments` 会从根因上修复它接受的标记。当注释声称存在诸如“不要删除”之类的约束时，技能会提议将该约束固化为类型、测试或 lint 规则。无论哪种方式，这条注释都会被移除。

这套分工值得理清：`deslop` 清理代码中的冗余，`unslop` 清理文字中的冗余，而 `no-comments` 把注释交给没有写过它们的评审者。在清理和检查过程中，如果需要构建可复用的本地工具来驱动 CLI 或浏览器界面，请参阅 [`control-cli`](../../../skills/control-cli/SKILL.md) 和 [`control-ui`](../../../skills/control-ui/SKILL.md)。

**常见误区：** 清理不是可有可无的润色。满是复述性注释和防御性冗余代码的 diff，在评审者眼中就是半成品，而多出来的代码正是下一个 bug 藏身的地方。如果感觉 diff 臃肿，在提交前就请 `deslop` 出手，不要等到评审指出后再处理。

下一篇：[验证结果并发起 PR](06-verify-and-ship.md)。
