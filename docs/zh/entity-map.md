# 概念与实体映射（Entity Map）

帮助你在读文档和写代码时，把**概念**落到**常见代码/配置实体**上（命名随官方 SDK 版本可能变化，以官方 API 为准）。

```text
学习者视角                         运行时视角
任务目标 -----> Deep Agent 实例 -----> LangGraph 运行时
自定义工具 ----'                           |
内置能力 --------------------------------'|
                                           v
                                   线程 / 检查点状态
```

| 概念 | 你在文档里会读到 | 典型落点（示意） |
|------|------------------|------------------|
| 代理实例 | create_deep_agent / 等价工厂 | Python 中构造的 agent 对象 |
| 消息与回合 | messages、invoke | `agent.invoke({...})` 的输入输出形状 |
| 规划 | write_todos、todo 列表 | 内置工具行为；官方 Quickstart 有说明 |
| 文件与上下文卸载 | read_file / write_file 等 | 内置工具 + 后端；见官方 Backends / 快速入门 |
| 子代理 | subagent 相关 API | 官方「子代理」章节 |
| 记忆 | long-term memory | 官方「长期记忆」章节 |
| 模型 | provider:model 字符串或模型实例 | `create_deep_agent(model=...)` |
| 观测 | LangSmith | 环境变量与官方追踪说明 |

**读法提示**：先掌握「一次 invoke 里消息如何进出」，再叠加规划、文件、子代理；否则权限与后端会显得像孤立功能。

## 工程排障映射（问题到实体）

| 现象 | 优先检查实体 | 常见根因 |
|------|--------------|----------|
| 没有触发工具调用 | 模型能力、工具注册、提示词约束 | model 不支持 tool calling；工具签名不可用 |
| 执行到中途中断且无法恢复 | checkpointer、thread_id | 未配置检查点或恢复时 thread 不一致 |
| 文件工具行为异常 | FilesystemBackend/root_dir/sandbox | root 目录权限或隔离策略不匹配 |
| 人审规则没有生效 | permissions、interrupt_on、backend | 敏感工具未纳入规则或规则匹配不到 |
| 轨迹里看不到关键节点 | LangSmith 环境变量与调用入口 | tracing 未启用或入口绕过统一 invoke |

## 版本升级时的最小核查

```text
升级依赖或 API
        |
        v
验证 invoke 输入输出形状
        |
        v
验证工具注册与调用
        |
        v
验证状态与恢复
        |
        v
验证 LangSmith 轨迹
```
