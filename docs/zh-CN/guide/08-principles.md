# 用原则名称引导方向

[English](../../guide/08-principles.md) | [简体中文](08-principles.md)

tomato 将 24 条原则分别作为独立的技能提供。`tomato-mode` 技能会在每个多步骤任务开始时读取原则索引，应用任务触发的原则，并在回复中点名每条应用的原则以及它改变了哪项决策。

你很少需要直接调用某条原则技能，而是用它的名称用平实的话引导代理。每个名称都对应一条代理已经读过的完整规则，因此一个词组比一段话的指令更能精准地调整工作方向。（如果你确实想直接加载某条原则，请按名称要求使用 `principle-<name>` 技能——只有在将技能映射为斜杠命令的宿主环境中，`/principle-<name>` 才能作为斜杠简写使用。）

## 实际引导示例

假设代理正准备在三个现有适配器之外再硬加一个新适配器：

```text
use subtract before you add. delete the obsolete adapters first, then design what's left.
```

假设它因为构建通过就宣称任务成功：

```text
apply prove it works. run the real import flow and show me the written records.
```

假设两个并行尝试即将写入同一个分支：

```text
separate before serializing shared state. give each attempt its own worktree, no locks.
```

这些短语之所以能生效，是因为背后的规则足够具体。代理仍然必须在回复中说明这条规则改变了哪项决策。如果引用了原则却没有任何决策变化，说明代理只是说出了规则的名字，并没有真正应用它。

## 24 条原则速览

核心原则决定构建多少内容，以及何时重新思考设计：

- [Laziness Protocol（懒惰协议）](../../../skills/principle-laziness-protocol/SKILL.md) 优先选择删除，以及能解决问题的最小改动。
- [Foundational Thinking（基础优先思考）](../../../skills/principle-foundational-thinking/SKILL.md) 在编写逻辑之前先选定核心数据结构。
- [Redesign from First Principles（从第一性原理重新设计）](../../../skills/principle-redesign-from-first-principles/SKILL.md) 把新需求当作从第一天起就存在的需求来整合。
- [Attack the Premise（攻击前提）](../../../skills/principle-attack-the-premise/SKILL.md) 写下两次或多次失败修复共同依赖的前提，并在下一次修复前直接检验它。
- [Subtract Before You Add（先减法后加法）](../../../skills/principle-subtract-before-you-add/SKILL.md) 在往上叠加新东西之前先清除累赘。
- [Minimize Reader Load（最小化读者负担）](../../../skills/principle-minimize-reader-load/SKILL.md) 折叠读者必须在脑中维持的层级和隐藏状态。
- [Outcome-Oriented Execution（结果导向执行）](../../../skills/principle-outcome-oriented-execution/SKILL.md) 让重写向目标设计收敛，而不是保留一次性的兼容中间态。
- [Experience First（体验优先）](../../../skills/principle-experience-first/SKILL.md) 优先保证用户得到的结果，而非实现的便利。
- [Exhaust the Design Space（穷尽设计空间）](../../../skills/principle-exhaust-the-design-space/SKILL.md) 在没有先例时构建两三个相互竞争的原型。
- [Build the Lever（打造杠杆）](../../../skills/principle-build-the-lever/SKILL.md) 编写能完成工作或证明工作成果的脚本，让评审者可以重新运行。当代理反复手动做同一件事时，让它写出自己希望拥有的工具或技能。如果某个步骤每次都能用脚本以同样方式完成，就用脚本，把代理留给需要判断的环节。

架构原则决定状态、校验和兼容性放在哪里：

- [Model the Domain（领域建模）](../../../skills/principle-model-the-domain/SKILL.md) 把重复出现的规则编码进一个结构，而不是散落各处的条件判断。
- [Boundary Discipline（边界纪律）](../../../skills/principle-boundary-discipline/SKILL.md) 在边界处做校验，并信任内部类型。
- [Type System Discipline（类型系统纪律）](../../../skills/principle-type-system-discipline/SKILL.md) 让非法状态在类型上无法表示。
- [Make Operations Idempotent（操作幂等化）](../../../skills/principle-make-operations-idempotent/SKILL.md) 让重试收敛到同一个最终状态。
- [Migrate Callers Then Delete Legacy APIs（迁移调用方后删除旧 API）](../../../skills/principle-migrate-callers-then-delete-legacy-apis/SKILL.md) 在同一波改动中完成迁移和删除。
- [Separate Before Serializing Shared State（共享状态串行化前先分离）](../../../skills/principle-separate-before-serializing-shared-state/SKILL.md) 在添加协调机制之前先消除共享。

验证原则定义了什么才算证据：

- [Prove It Works（证明它有效）](../../../skills/principle-prove-it-works/SKILL.md) 验证真实产物，而不是替代指标。
- [Fix Root Causes（修复根因）](../../../skills/principle-fix-root-causes/SKILL.md) 在改代码之前先复现问题并追溯到根因。
- [Sequence Work into Verifiable Units（将工作排序为可验证单元）](../../../skills/principle-sequence-verifiable-units/SKILL.md) 每个小单元都以一次检查收尾，再开始下一个。
- [Test Behavior, Not Implementation（测行为而非实现）](../../../skills/principle-test-behavior-not-implementation/SKILL.md) 断言代码使用者能观察到的行为，使得行为损坏时测试失败、内部实现改变时测试依然通过。
- [Explain the Number（解释数字）](../../../skills/principle-explain-the-number/SKILL.md) 在任何人相信或引用一个测量数字之前，说明是什么限制了它，并排除它测错了对象的可能。[`benchmark-checklist`](../../../skills/benchmark-checklist/SKILL.md) 技能把它转化为七个需要根据真实运行来回答的问题。

委派原则让并行工作保持有序：

- [Guard the Context Window（守护上下文窗口）](../../../skills/principle-guard-the-context-window/SKILL.md) 在有子代理可用时把大量阅读任务路由给子代理，并把结论留在主对话中。
- [Never Block on the Human（永不阻塞等待人类）](../../../skills/principle-never-block-on-the-human/SKILL.md) 先推进可逆的工作，再展示结果。

还有一条元原则：

- [Encode Lessons in Structure（将经验编码进结构）](../../../skills/principle-encode-lessons-in-structure/SKILL.md) 把你重复过两次的建议变成 lint、检查或脚本。[`correct`](../../../skills/correct/SKILL.md) 技能会把它应用到整个仓库，具体见[打造你自己的模式](09-make-it-yours.md#用-correct-修复环境)。

不需要背下这份清单。现在浏览一遍即可，之后当你发现代理正在做某件本可以被这里某个名字阻止的事时，再回来查。词汇就是这样记住的。

下一篇：[打造你自己的模式](09-make-it-yours.md)。
