# s00：架构总览与学习地图

欢迎来到 **learn-deep-agents**。在逐章深入之前，先用一张地图对齐：Deep Agents 解决什么问题、本仓库如何分段、读完应能做什么。

## Deep Agents 在解决什么问题

复杂任务往往同时具备：

- **多步**：需要拆解、跟踪、修订计划；
- **长程**：上下文易爆炸，需要压缩、卸载与隔离；
- **委托**：子任务适合独立上下文执行（子代理）；
- **工程化**：权限、人审、追踪、沙箱执行。

Deep Agents 把这些模式做成 **harness 默认值 + 可配置扩展**，底层依托 **LangGraph** 等运行时。产品层叙述见 [langchain.com/deep-agents](https://www.langchain.com/deep-agents)；机制细节见 [官方文档索引](https://docs.langchain.com/deepagents)。

## 本仓库的四条学习阶段（依赖顺序）

| 阶段 | 章节 | 目标 |
|------|------|------|
| **A 入门基线** | s01–s03 | 建立「harness vs 裸循环」心智模型；完成环境与最小 `create_deep_agent` 路径。 |
| **B 核心机制** | s04–s07 | 掌握规划、文件系统/上下文、子代理、长期记忆的主干语义。 |
| **C 工程化** | s08–s11 | 自定义提示与工具、后端与沙箱、权限与人审、LangSmith 观测。 |
| **D 应用与选型** | s12 | CLI、与其他框架/ harness 对照、延伸阅读。 |

**关键依赖**：若尚未建立「一次 invoke 中消息—模型—工具—写回」的路径，不要跳过 s02–s03 直接读子代理或后端。

## 主章节一览（一期 s01–s12）

| ID | 文件 | 主题 |
|----|------|------|
| s01 | [s01-what-is-deep-agents.md](./s01-what-is-deep-agents.md) | 什么是 Deep Agents / harness / 与 LangChain·LangGraph 边界 |
| s02 | [s02-environment-and-install.md](./s02-environment-and-install.md) | 环境、安装、API Key、官方 Quickstart 对齐 |
| s03 | [s03-create-deep-agent-minimal.md](./s03-create-deep-agent-minimal.md) | 最小代理：模型字符串、tools、invoke |
| s04 | [s04-builtin-tools-and-planning.md](./s04-builtin-tools-and-planning.md) | 内置工具与规划（write_todos） |
| s05 | [s05-filesystem-and-context.md](./s05-filesystem-and-context.md) | 文件系统与上下文卸载 |
| s06 | [s06-subagents.md](./s06-subagents.md) | 子代理与上下文隔离 |
| s07 | [s07-long-term-memory.md](./s07-long-term-memory.md) | 长期记忆 |
| s08 | [s08-customization-prompt-tools.md](./s08-customization-prompt-tools.md) | 自定义 system prompt 与工具 |
| s09 | [s09-backends-and-sandbox.md](./s09-backends-and-sandbox.md) | Backends 与沙箱执行 |
| s10 | [s10-permissions-and-hitl.md](./s10-permissions-and-hitl.md) | 权限与人审 |
| s11 | [s11-observability-langsmith.md](./s11-observability-langsmith.md) | LangSmith 追踪与调试 |
| s12 | [s12-cli-and-comparison.md](./s12-cli-and-comparison.md) | CLI 与产品对比选型 |

## 桥接文档（阅读顺序优先）

- [s00d-chapter-order-rationale.md](./s00d-chapter-order-rationale.md) — 章节顺序的依赖理由。
- [s00f-code-reading-order.md](./s00f-code-reading-order.md) — 文档与 `agents/` 的阅读顺序。

辅助：[glossary.md](./glossary.md)、[entity-map.md](./entity-map.md)、[teaching-scope.md](./teaching-scope.md)。

## 读完一期后你应能回答

- Deep Agents 相对「自己写 while + tools」多提供了哪些**默认机制**？
- 规划、文件工具、子代理、记忆分别解决**哪类失败**？
- 模型、后端、权限、追踪在**配置面**如何介入同一条执行路径？

## 三条学习提示

1. **先最小再增强**：每章先理解「最小正确行为」，再打开官方「Customization」等扩展阅读。
2. **术语先查表**：见 [glossary.md](./glossary.md)，避免把 LangGraph 概念与 harness 默认值混为一谈。
3. **卡住就回到实体映射**：见 [entity-map.md](./entity-map.md)。

## 工程数据流总览（用于后续章节定位）

```text
用户输入
    |
    v
规划与任务拆分
    |
    v
模型推理
    |
    v
工具调用
    |
    v
状态与消息写回
    |
    v
检查点或线程状态
    |
    v
下一轮执行或恢复
```

这张图是 `s03-s11` 的统一“骨架图”：

- `s04-s07` 主要改进 `planner/toolCall/stateWrite`；
- `s09-s10` 主要约束 `toolCall` 的执行边界与人工审批；
- `s11` 主要观测整条链路中的每个节点与事件。

## 生产化阅读建议（面向团队）

- 先把每章“状态与配置”抽成团队自己的 checklist（模型、后端、权限、人审、追踪）。
- 把每章“常见误区”映射到 code review 清单，避免上线后才补安全边界。
- 章节演进顺序要和项目里程碑同步：先可跑，再可控，再可观测。

---

**要点**：好的章节顺序是**依赖图**，不是功能列表。下一步请读 [s00d-chapter-order-rationale.md](./s00d-chapter-order-rationale.md)。
