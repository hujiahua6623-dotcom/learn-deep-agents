# 术语表（Glossary）

> 定义以 [LangChain Deep Agents 文档](https://docs.langchain.com/deepagents) 为主；若官方更新命名，以官方为准并修订本表。

## 统一译法（写作约定）

- `harness`：统一写作“agent harness（代理脚手架）”，首次出现可中英并列，后文可简写“harness”。
- `tool calling`：统一写作“工具调用（tool calling）”，避免“函数调用代理”这类歧义表达。
- `thread_id`：统一称“线程 ID”，用于区分会话执行上下文。
- `checkpoint/checkpointer`：统一称“检查点/检查点存储”，强调其用于中断恢复与可继续执行。
- `backend`：统一称“后端（backend）”，指工具执行与文件访问实际落点。
- `context`：统一称“上下文”，`context management` 统一称“上下文管理”。

| 术语 | 解释 |
|------|------|
| **Agent / Agent harness** | 代理：模型 + 工具 + 循环；**harness** 指带有一套默认工具、提示与运行时的「成品脚手架」，Deep Agents 即此类产品化封装。 |
| **Deep Agents** | LangChain 旗下的 deep-agents：**面向长程、多步任务**的 SDK/CLI，内置规划、文件系统、子代理等能力。 |
| **LangChain** | 提供模型抽象、工具、代理构建块等的框架层。 |
| **LangGraph** | 图/状态机运行时：流式、持久化执行、人审等；Deep Agents 构建于其之上。 |
| **Tool calling** | 模型产出结构化工具调用，运行时执行工具并将结果写回对话/状态。 |
| **Planning / write_todos** | 将目标拆解为可跟踪步骤的内置规划能力（具体 API 以官方为准）。 |
| **Subagent** | 子代理：将子任务委托给**隔离上下文**的执行单元，避免父对话无限膨胀。 |
| **Context management** | 压缩历史、大工具结果卸载、子代理隔离等，使长程任务可继续。 |
| **Virtual filesystem / file tools** | 代理通过文件类工具读写「工作区」以卸载长文本、存中间结果（语义以官方文档为准）。 |
| **Long-term memory** | 跨会话持久化的记忆能力（配置与边界见官方）。 |
| **Backend** | 代码执行或文件访问背后的可插拔后端（如本地与沙箱）。 |
| **HITL（Human-in-the-loop）** | 敏感操作前暂停等待人类批准。 |
| **LangSmith** | 追踪、评估与部署相关的平台能力；与 Deep Agents 集成用于观测。 |
| **Deep Agents CLI** | 终端侧使用 Deep Agents 的入口（见官方 CLI 文档）。 |

## 工程上下文中的术语关系

```text
agent harness
    |
    +---> tool calling -----> backend / sandbox
    |
    v
LangGraph 运行时
    |
    +---> checkpoint / checkpointer
    |
    +---> HITL
    |
    +---> LangSmith
```

这个关系图用于避免“名词孤立理解”：

- `harness` 决定默认行为入口；
- `runtime` 决定状态流转与恢复能力；
- `backend/sandbox` 决定工具执行边界；
- `LangSmith` 决定可观测与调试效率。

## 术语使用检查（写作与评审）

- 同一篇文档里避免把 `thread_id` 写成 session id、conversation id 等多种说法。
- 首次出现 `checkpoint` 时必须说明用途：恢复、继续执行或人工审批衔接。
- 写到 `backend` 时必须同时交代权限边界，不单独谈性能。
