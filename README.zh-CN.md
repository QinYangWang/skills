# Agent 技能

[English](README.md) | [简体中文](README.zh-CN.md)

这是一套包含 64 个可移植 Agent 技能的合集，面向真实代码仓库。这些技能改编或构建自[上游合集](https://github.com/cursor/plugins/tree/main/pstack)，并经过重写，不再依赖 Cursor 的工具、路径、模型、插件、云端代理或托管自动化服务。特定产品的集成（例如 Grok 机器人界面和 Slack 频道自动化包）已被剔除。

## 安装

```bash
npx skills add QinYangWang/skills -g
```

如需先查看可用技能列表，或从本地检出的仓库安装：

```bash
npx skills add QinYangWang/skills --list
npx skills add ./ -g
```

`npx skills` 会将技能安装到 `.agents/skills/`（加 `-g` 时安装到 `~/.agents/skills/`），或你选择的其他技能目录。你也可以直接把任何 `skills/<name>/` 文件夹复制到宿主工具的技能目录中。

## 快速上手

用自然语言向你的代理提出要求；如果你的宿主工具将技能暴露为斜杠命令，也可以使用 `/skill-name`：

- **进行严谨的工程工作：** `tomato-mode` —— 理解任务，从 22 个 `playbook`（`bug fix`、`feature`、`refactoring`、`perf`、`hillclimb`、`shipping`、`autonomous run` 等）中选择一个，分派给同级技能，并用证据进行验证。
- **挑选技能或了解工作流：** 用自然语言询问哪个技能合适，或阅读[指南](docs/zh-CN/guide/README.md)、[提示词说明](docs/zh-CN/prompting.md)和[实用配方](docs/zh-CN/recipes.md)。
- **按角色配置模型（可选）：** `setup-tomato` —— 将纯 Markdown 格式的模型偏好写入 `.tomato/models.md`（项目级）或 `~/.config/tomato/models.md`（用户级）。没有此文件时，所有角色默认使用 `inherit`（当前会话模型）。

## 可移植性是如何实现的

- **技能之间通过文件或名称互相调用：** 当宿主工具的技能列表中包含目标技能时，使用宿主的技能加载器；否则，相对于当前技能读取 `../<name>/SKILL.md`。
- **子代理是一种能力，而非自定义类型：** 委派任务使用宿主通用的子代理工具；如果宿主不支持子代理，则退化为在当前上下文内顺序执行。并行写入者使用本地 `git worktree` 隔离，而不是云端虚拟机。`tomato-mode` 委派的任务会先阅读 [`worker.md`](skills/tomato-mode/worker.md)。
- **模型覆盖是可选的：** 配置值可以是 `inherit`，也可以是宿主报告的精确模型标识符（在宿主支持 effort 参数时，可选附加 `@effort`）。模型字符串绝不会按厂商的命名规则被重写。
- **文件和规则使用开放位置：** 项目技能放在 `.agents/skills/`，用户技能放在 `~/.agents/skills/`，持久的仓库说明放在 `AGENTS.md`，可强制执行的规则体现在代码、类型、linter、测试和 CI 中。
- **会话历史优雅降级：** 优先使用当前上下文、宿主历史工具或用户提供的对话记录，其次使用 git/PR/issue/CI 记录。它绝不假设某个厂商特定的对话记录目录。
- **PR 自动化使用你的代码托管平台：** GitHub 相关工作使用 `gh`（或已配置的代码托管平台 API）。自动审查评论按通用审查机器人线程处理；不需要 Bugbot 或 Cursor 云端代理。
- **长时间或定时任务使用有边界的循环：** `loop` 技能针对一个可证伪的停止条件运行，并设有截止时间；它使用宿主的唤醒机制、有边界的代码托管平台监视器或 shell 轮询，而不是厂商的自动化服务。

## 技能列表

### 编排与技能编写

| 技能 | 用途 |
| --- | --- |
| [tomato-mode](skills/tomato-mode/SKILL.md) | 默认的严谨工作流入口，包含 22 个 `playbook` 和一份 24 条原则的索引。 |
| [setup-tomato](skills/setup-tomato/SKILL.md) | 按角色选择模型标识符和推理预算，或保持 `inherit`。 |
| [figure-it-out](skills/figure-it-out/SKILL.md) | 当内置 `playbook` 都不合适时，设计一个严谨、可审计的自定义 `playbook`。 |
| [create-skill](skills/create-skill/SKILL.md) | 编写并验证采用渐进式披露、可移植的 `SKILL.md` 技能。 |
| [loop](skills/loop/SKILL.md) | 针对可证伪的停止条件重复执行，使用宿主唤醒、有边界的监视器或轮询。 |
| [automate-me](skills/automate-me/SKILL.md) | 挖掘你的工作风格，起草或更新个人专属的 `<handle>-mode` 技能。 |

### 理解、上下文与沟通

| 技能 | 用途 |
| --- | --- |
| [how](skills/how/SKILL.md) | 结合代码讲解一个子系统是如何运作的。 |
| [why](skills/why/SKILL.md) | 根据提交记录、PR 讨论和历史档案解释代码为什么被写成这样。 |
| [teach](skills/teach/SKILL.md) | 通过一段连贯的讲解和图表，帮助你理解一项改动或一个子系统。 |
| [recall](skills/recall/SKILL.md) | 重建你在某个主题上的当前工作上下文，浓缩为一份精炼的状态摘要。 |
| [ketchup](skills/ketchup/SKILL.md) | 让你跟上对话中发生的变化，以及哪些决定正等待你拍板。 |
| [ketchup-video](skills/ketchup-video/SKILL.md) | 将 ketchup 的进度回顾渲染成带字幕的简短幻灯片视频。 |
| [in-your-own-words](skills/in-your-own-words/SKILL.md) | 在开始工作前，先复述一遍目标和问题。 |
| [sharpen](skills/sharpen/SKILL.md) | 在执行粗略提示词之前先打磨它，把实验性想法与个人偏好分开。 |
| [reframe](skills/reframe/SKILL.md) | 把模糊的想法转化为精确的领域术语和更清晰的问题陈述。 |
| [bro](skills/bro/SKILL.md) | 用平实、无行话的语言重述上一条消息。 |
| [reflect](skills/reflect/SKILL.md) | 将长任务中的经验教训沉淀为持久的技能修改。 |
| [correct](skills/correct/SKILL.md) | 把代理反复犯的错误转化为更高层的结构性修复和规则。 |
| [show-me-your-work](skills/show-me-your-work/SKILL.md) | 在长时间或无人值守的运行中，保留一份可供审查的 TSV 决策轨迹。 |

### 设计与并行执行

| 技能 | 用途 |
| --- | --- |
| [architect](skills/architect/SKILL.md) | 在跨越函数边界之前，先确定数据结构、类型和模块边界。 |
| [arena](skills/arena/SKILL.md) | 并行生成 N 个候选方案，交叉评审，选出基础方案，吸收各方优点并验证。 |
| [swarm](skills/swarm/SKILL.md) | 将工作单元分派给多个执行者并行处理或竞速，汇总为一份有证据支撑的报告。 |
| [interrogate](skills/interrogate/SKILL.md) | 对抗性审查，只有能在运行中复现的发现才会被保留。 |

### 验证、测试与运行时控制

| 技能 | 用途 |
| --- | --- |
| [verify-this](skills/verify-this/SKILL.md) | 用基线和实验组产物证明一个可证伪的论断，并给出明确结论。 |
| [tdd](skills/tdd/SKILL.md) | 当存在低成本的本地测试路径时，先编写失败的行为测试，再进行修复。 |
| [blast-radius](skills/blast-radius/SKILL.md) | 找出看似微小的改动可能破坏什么，并通过运行代码证明关键的安全事实。 |
| [benchmark-checklist](skills/benchmark-checklist/SKILL.md) | 在报告或依据测量出的性能提升/回退采取行动之前，先对其进行严格审查。 |
| [create-verification-skill](skills/create-verification-skill/SKILL.md) | 生成一个项目本地技能，带有驱动并证明应用行为的功能地图。 |
| [maintain-verification-skill](skills/maintain-verification-skill/SKILL.md) | 保持项目验证技能的功能地图与应用程序同步。 |
| [create-formal-verification-skill](skills/create-formal-verification-skill/SKILL.md) | 用合适的正式验证工具验证一条难以测试的性质，并生成复查技能。 |
| [maintain-formal-verification-skill](skills/maintain-formal-verification-skill/SKILL.md) | 在被覆盖的代码变更后更新并重新运行形式化验证。 |
| [statechart](skills/statechart/SKILL.md) | 检查 TLA+ 模型或 Lean 4 证明，并渲染标出失败或缺口的状态图。 |
| [control-cli](skills/control-cli/SKILL.md) | 构建本地 PTY/tmux 测试台，用于驱动、检查和剖析交互式 CLI 与 TUI。 |
| [control-ui](skills/control-ui/SKILL.md) | 构建本地浏览器/CDP 测试台，用于 UI 验证、截图和性能分析。 |

### 代码质量与文字表达

| 技能 | 用途 |
| --- | --- |
| [deslop](skills/deslop/SKILL.md) | 在保持行为不变的前提下，清除分支 diff 中 AI 生成的劣质代码。 |
| [no-comments](skills/no-comments/SKILL.md) | 通过独立审查者剔除多余注释，并将真实约束编码进代码。 |
| [no-prose](skills/no-prose/SKILL.md) | 用结构和检查替代可强制执行的文字说明，削减面向代理的 Markdown 臃肿内容。 |
| [unslop](skills/unslop/SKILL.md) | 去除 AI 写作痕迹，让文字更精炼。 |
| [technical-writing](skills/technical-writing/SKILL.md) | 面向文档、RFC、README、PR 描述和提交信息的分层写作标准。 |
| [typescript-best-practices](skills/typescript-best-practices/SKILL.md) | 将类型系统的纪律落实到具体的 TypeScript 语法和模式上。 |

### 原则（24 条）

应用某条原则时，阅读对应的叶子技能；`tomato-mode` 会在内部直接索引它们。

- **核心：** [laziness-protocol](skills/principle-laziness-protocol/SKILL.md)、[foundational-thinking](skills/principle-foundational-thinking/SKILL.md)、[redesign-from-first-principles](skills/principle-redesign-from-first-principles/SKILL.md)、[attack-the-premise](skills/principle-attack-the-premise/SKILL.md)、[subtract-before-you-add](skills/principle-subtract-before-you-add/SKILL.md)、[minimize-reader-load](skills/principle-minimize-reader-load/SKILL.md)、[outcome-oriented-execution](skills/principle-outcome-oriented-execution/SKILL.md)、[experience-first](skills/principle-experience-first/SKILL.md)、[exhaust-the-design-space](skills/principle-exhaust-the-design-space/SKILL.md)、[build-the-lever](skills/principle-build-the-lever/SKILL.md)
- **架构：** [model-the-domain](skills/principle-model-the-domain/SKILL.md)、[boundary-discipline](skills/principle-boundary-discipline/SKILL.md)、[type-system-discipline](skills/principle-type-system-discipline/SKILL.md)、[make-operations-idempotent](skills/principle-make-operations-idempotent/SKILL.md)、[migrate-callers-then-delete-legacy-apis](skills/principle-migrate-callers-then-delete-legacy-apis/SKILL.md)、[separate-before-serializing-shared-state](skills/principle-separate-before-serializing-shared-state/SKILL.md)
- **验证：** [prove-it-works](skills/principle-prove-it-works/SKILL.md)、[fix-root-causes](skills/principle-fix-root-causes/SKILL.md)、[sequence-verifiable-units](skills/principle-sequence-verifiable-units/SKILL.md)、[test-behavior-not-implementation](skills/principle-test-behavior-not-implementation/SKILL.md)、[explain-the-number](skills/principle-explain-the-number/SKILL.md)
- **委派：** [guard-the-context-window](skills/principle-guard-the-context-window/SKILL.md)、[never-block-on-the-human](skills/principle-never-block-on-the-human/SKILL.md)
- **元原则：** [encode-lessons-in-structure](skills/principle-encode-lessons-in-structure/SKILL.md)

## 测试与校验

需要 Node 22+（推荐 Node 24）：

```bash
npm test
```

这会对每个技能运行 frontmatter、可移植性和相对链接检查。`tomato-mode` 的 PR 监视器测试套件也可以使用 Bun 在其脚本目录下运行，而 `statechart` 提供可用 Node 运行的跨平台单元测试：

```bash
cd skills/tomato-mode/scripts && bun install --frozen-lockfile && bun run typecheck && bun test watch-pr
cd skills/statechart/scripts && npm install --no-package-lock && node --disable-warning=ExperimentalWarning --test --test-timeout=15000 test/chart.test.ts test/messages.test.ts test/tlc-out.test.ts test/plain-tlc.test.ts
```

`statechart` 完整的上游测试套件（在该文件夹中运行 `npm test`）需要 POSIX 环境以及 Java/TLC 和 Lean/Pele 工具链。在原生 Windows 上，请使用 `node --disable-warning=ExperimentalWarning scripts/statechart.ts` 调用 CLI，而不是 POSIX 的 `sh` 启动脚本。`.gitattributes` 固定使用 LF 换行符，以确保 shell 启动脚本和录制的 TLC 测试夹具在 Windows 检出后仍能正常工作。

## 许可证

MIT。见 [LICENSE](LICENSE)。改编的技能在 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) 中保留了上游的 MIT 声明。
