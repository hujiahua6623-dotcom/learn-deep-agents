# s12：CLI 与选型对比（CLI & Comparison）

**章节 ID**：`s12` | **阶段**：D | **前置**：s01–s11 | **对应示例（Phase 2）**：无（以 CLI 交互为主）

> 预计用时：20-35 分钟
> 完成标准：能用 3-5 句话说清本章新增机制、配置落点，并完成本章最小实践。


## 本章解决什么问题

完成学习主线的最后一跳：把前面 11 章的机制知识转化为两种现实能力。

1. **日常工作能力**：在终端里用 Deep Agents CLI 落地任务；
2. **架构决策能力**：面对真实项目，判断何时选 Deep Agents，何时选 LangGraph 或其他方案。

这一章不是再讲新机制，而是讲“怎么把机制组合成工作流与选型结论”。

## 核心概念

### 1) CLI 是 SDK 能力的操作入口

Deep Agents CLI 与 SDK 共享同一条核心哲学（harness + runtime），区别主要在交互形态：

- SDK：偏“代码内集成、可编排”；
- CLI：偏“人机协作、即时执行”。

### 2) 选型不是“哪个更强”，而是“哪个更匹配”

一个实用选型问题应该至少包含三维：

- 任务复杂度与不确定性；
- 团队现有工程能力（是否熟悉 LangGraph 级别控制）；
- 安全与观测要求（权限、HITL、追踪、部署形态）。

### 3) Comparison 页面是输入，不是结论

官方 comparison 能帮你快速对齐功能面，但最终决策还要结合：

- 你们任务结构；
- 你们容错和上线节奏；
- 你们维护成本预算。

## 状态与配置

| 类别 | 落点 | 本章关注点 |
|------|------|------------|
| CLI 安装/使用 | 官方 CLI 文档 | 以官方命令为准，不在教程里硬编码易变参数 |
| 模型与凭据 | 环境变量（与 SDK 共用） | 和 s02 保持一致，避免两套配置 |
| 项目安全策略 | 权限/HITL/后端约束 | CLI 成功并不等于可直接生产 |
| 观测闭环 | LangSmith / 运行日志 | 复用 s11 的调试方法 |

建议把 CLI 看作“快速执行面”，而不是绕开工程规范的捷径。

## 最小实践

本章无仓库内 `agents/` 脚本；CLI **具体子命令与安装方式**以官方为准。下面给出**典型 Bash 形态**（占位符，安装后把 `<cli>` 换成文档中的可执行名）：

```bash
# 1) 先确认本仓库 Python 环境与模型 key（与 s02/s03 衔接）
python agents/s02_env_check.py

# 2) 安装 CLI / 入口（命令以官方页面为准）
# pip install ...   # 见 https://docs.langchain.com/oss/python/deepagents/cli

# 3) 查看帮助（示例）
<cli> --help

# 4) 运行一次性任务（示例；真实 flags 以官方为准）
# <cli> run "Summarize docs/zh/s00-architecture-overview.md in 5 bullets"
```

### Step 1：按官方文档安装并启动 CLI

使用官方最新 CLI 文档完成安装与首次运行（避免教程写死命令版本）：

- [Deep Agents CLI](https://docs.langchain.com/oss/python/deepagents/cli)

### Step 2：做一个“低风险真实任务”

建议任务：

- 读取当前仓库某个文档并生成小结；
- 对 `docs/zh` 目录给出阅读路径建议；
- 输出结果到新文件（非破坏性操作）。

目标是验证：你能把前面章节学到的“规划、上下文、安全、观测”迁移到 CLI 工作流。

### Step 3：完成一次选型小结

阅读官方 comparison 页面后，写下你们团队的 3 条决策结论，例如：

1. 哪类任务优先 Deep Agents；
2. 哪类任务继续用 LangGraph 手工编排；
3. 生产上线前的最小安全/观测检查清单。

- [Deep Agents CLI](https://docs.langchain.com/oss/python/deepagents/cli)
- [Comparison](https://docs.langchain.com/oss/python/deepagents/comparison)

## 回接主循环

CLI 与 SDK 底层仍是同一条 harness 循环。  
你可以把 CLI 视为“把同一循环暴露给终端交互”的执行面：

- 模型决策仍会触发工具；
- 工具结果仍会写回状态；
- 权限/审批/观测仍然生效（若已配置）。

所以 s12 不是脱离前文的新世界，而是对前文机制的操作化封装。

## 常见误区

1. **CLI 跑通一次就当生产可用。**  
   纠正：仍需后端边界、权限、人审、观测四件套。

2. **把 CLI 当成“免设计”工具。**  
   纠正：任务描述质量、工具边界、审批策略仍决定结果质量。

3. **选型只看功能矩阵。**  
   纠正：必须同时看团队能力、维护成本和失败可恢复性。

4. **忽视与 SDK 的协同。**  
   纠正：CLI 适合快速执行；稳定场景应沉淀为 SDK/服务化能力。

## 官方延伸阅读

- [Deep Agents CLI](https://docs.langchain.com/oss/python/deepagents/cli)
- [Comparison](https://docs.langchain.com/oss/python/deepagents/comparison)
- [Agent harnesses 概念](https://docs.langchain.com/oss/python/concepts/products)

## 与下一章

一期止于 s12；扩展主题（ACP、编辑器集成、多语言 deepagents）建议用 `s13+` 或附录开新章。

## 工程补充：选型与落地决策流

```text
CLI / SDK 试点验证
        |
        v
能力与边界评估
        |
        v
运维与观测成本评估
        |
        v
团队技能匹配
        |
        v
最终技术选型
```

## 配置落点速记

- CLI 适合快速试验，SDK 适合可复用流程与服务化集成。
- 选型时要并列评估：权限/HITL、后端隔离、可观测、恢复能力。
- 文档与 runbook 应同步沉淀，避免“只有试点脚本没有运维知识”。

## 生产建议（结课版）

- 把 `s03/s09/s10/s11` 作为生产前必过关卡：可跑、可控、可审、可查。
- 建立季度复盘：模型、工具、权限策略与追踪指标统一回顾。
