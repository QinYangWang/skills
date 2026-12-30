# 配置 tomato

[English](../../guide/01-setup.md) | [简体中文](01-setup.md)

在本页中，你将安装技能、选择 tomato 使用的模型，并运行你的第一个任务。整个设置过程就是复制技能文件夹，再加上一段简短的对话。

## 安装技能

tomato 提供标准的 Agent 技能：每个技能都是一个文件夹，里面有一个 `SKILL.md` 以及它自己的相对引用文件。把它们安装到你的代理宿主查找技能的位置：

- 项目级技能：`.agents/skills/<skill-name>/SKILL.md`
- 用户级全局技能：`~/.agents/skills/<skill-name>/SKILL.md`
- 或者宿主文档中注明的其他技能目录（许多宿主会直接读取 `.agents/skills/`）。

请复制整个技能文件夹（包括 `references/`、`scripts/` 和 `playbooks/`，如果存在的话），以保证同级链接和脚本正常工作。技能会相对于自身所在文件夹解析同级技能，因此保持扁平的 `<skills-root>/<skill-name>/` 目录结构是最简单的安装方式。检查宿主工具的技能目录列表中是否列出了它们；或者直接给代理一个技能的 `SKILL.md` 路径，让它读取并遵循。这里没有必须执行的插件市场命令。

下面示例中的 `/name` 是在将技能暴露为斜杠命令的宿主上使用的斜杠简写。在任何宿主上，用自然语言点出技能名称都有效：`use the setup-tomato skill`、`use tomato-mode: ...`。

## 选择模型

运行 [`setup-tomato`](../../../skills/setup-tomato/SKILL.md) 技能（输入 `use the setup-tomato skill` 或 `/setup-tomato`）。

`setup-tomato` 会检测宿主的子代理工具支持哪些模型，询问推理预算，展示每个角色（代码执行委派、判断决策、评审小组），并询问你的偏好。如果宿主提供问题界面 UI，你可以在该界面中回答，否则直接用纯文本回答。它会把纯 Markdown 配置写入 `~/.config/tomato/models.md`（用户级）或 `.tomato/models.md`（项目级——两者同时存在时项目级优先级更高）。如果你希望团队共享同一套模型选择，可以提交 `.tomato/models.md`；如果想让模型选择保留在个人本地，就放在 `~/.config/tomato/models.md`。

每个角色默认都是 `inherit`：tomato 在调用子代理时省略 `model` 和 `effort`，让子代理运行在你的会话模型上。这里没有硬编码任何厂商的模型简称。你只需覆盖自己关心的角色——非 `inherit` 的值必须是宿主报告的对子代理有效的精确模型标识符；也可以写成 `<model-id>@<low|medium|high|xhigh>` 来表达 effort 偏好。只有当宿主的子代理 API 支持 effort 参数时，才会单独传递 effort。

预算标签表示对已配置的非 `inherit` 模型的 effort 偏好：`large` 偏好 `xhigh` effort，`medium` 偏好 `high`，`small` 偏好 `medium`。预算永远不会改写模型标识符；在 `inherit` 角色上，一切都保持在会话模型上。面板角色（如 `arena runners`、`interrogate reviewers`）保存一个逗号分隔的列表，列表长度决定同时运行多少个子代理。某一行中写 `inherit-parent` 或 `auto` 也会被接受，作为 `inherit` 的旧式写法。

之后要修改模型，可以重新运行 `setup-tomato`、直接编辑文件，或删除某个角色的那一行以回退到 `inherit`。如果宿主拒绝了配置的模型 ID，tomato 会在本次调用中回退到 `inherit`，并报告一次该回退。

## 选择是否接受验证技能建议

设置结束时，`setup-tomato` 会在你的项目中寻找证明应用行为的方法，比如一个 `verify-*` 技能或已有的测试台。如果两者都没找到，它会提供一次选择：用 [`create-verification-skill`](../../../skills/create-verification-skill/SKILL.md) 技能生成一个。

同意的话，它会写入 `.agents/skills/verify-<app>/`（或你宿主的项目技能目录），这是一个项目本地技能，教代理像真实用户一样操作你的应用。交付给你之前，它会先证明该技能本身能正常工作一次。拒绝的话，设置会继续往下走。你随时可以自己动手运行 `create-verification-skill`。[验证并交付](06-verify-and-ship.md#创建项目验证技能) 中有深入介绍。

如果你是 tomato 新手，建议选同意。一个能自己检查工作的代理会持续干到检查通过为止；一个不能自检的代理则会把每个结果都丢回给你手工检查。在本指南的所有内容中，验证技能的回报最高。

随后，除非项目已经有正式验证技能，设置还会提供一次选择：用 [`create-formal-verification-skill`](../../../skills/create-formal-verification-skill/SKILL.md) 技能生成一个正式验证技能。测试只能检查人们想到要写下来的用例；而正式验证技能会在给定范围内检查代码的某条关键性质（例如“一个任务绝不会同时运行两次”）在所有情况下都成立。当你的代码涉及并发、重试、状态机或解析器，且 bug 代价高昂、测试又很少触及触发 bug 的用例时，建议选同意。否则选拒绝，以后情况变了再运行也不迟。[验证并交付](06-verify-and-ship.md#用形式化验证技能证明性质) 对此有介绍。

## 控制成本

tomato 会在子代理和评审小组上花费额外的 token。这是严谨性的代价。如果想少花一些：

- 重新运行 `setup-tomato`，选择更小的推理预算或更便宜的模型；或者让角色保持 `inherit`，与子代理共享会话模型。
- 让评审小组列表保持简短。列表中的每一项都会运行一个子代理。
- 把 `tomato-mode` 留给需要严谨性的工作。一个微小而明确的修改并不需要它。

## 运行你的第一个任务

挑一件真实但很小的事情，像向同事描述那样把它说出来：

```text
use the tomato-mode skill: add a --json flag to this command. text output stays byte-identical. verify both.
```

（在支持斜杠技能的宿主上，简短写法是 `/tomato-mode add a --json flag ...`。）

观察待办列表（如果代理没有待办工具，则观察它维护的 Markdown 清单）。排在前面的条目就是从匹配的 `playbook` 复制过来的步骤——对这个提示词来说，就是 Feature `playbook`。

如果想在长对话的后续追问中保持 `tomato-mode` 生效，可以说“keep tomato-mode active for this task”（在本任务中保持 tomato-mode 激活），或者在每个新任务开始时再次以 `tomato-mode` 开头。为一条消息加载的技能，在很长的对话中可能会逐渐淡出上下文；并不需要什么特殊的粘性模式快捷键。[指南第 2 页](02-tomato-mode.md#简短的后续指令) 介绍了后续追问和切换任务。

下一页：[通过 `tomato-mode` 分派工作](02-tomato-mode.md)。
