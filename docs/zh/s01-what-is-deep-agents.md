# s01：什么是 Deep Agents（概念与边界）

**章节 ID**：`s01` | **阶段**：A | **前置**：无 | **对应示例（Phase 2）**：`agents/s02_env_check.py`（本章末尾会用到）

> 预计用时：20-30 分钟
> 完成标准：能用 3-5 句话说清本章新增机制、配置落点，并完成本章最小实践。


## 本章解决什么问题

这一章只做一件事：把 **Deep Agents 的定位**讲清楚，让你在后续学习里不走弯路。

如果一开始不澄清定位，后面很容易出现两种反复：

- 误把 Deep Agents 当成“普通聊天 API 封装”；
- 误把 Deep Agents 当成“万能自动化平台”。

本章结束时你应该能回答三句话：

1. Deep Agents 是什么（它是 agent harness，不是单个模型能力）；
2. 它与 LangChain、LangGraph 的关系是什么；
3. 为什么下一步必须先学 s02/s03，而不是直接跳到子代理或记忆。

## 先看一个真实痛点

假设你要做一个“行业研究助手”。用户会提出这样的请求：

> “帮我比较 A/B/C 三家公司近三年的 AI 战略，给出结论，并把数据来源留档。”

如果你只用“模型 + 搜索工具 + while 循环”，很快会遇到这些问题：

- **任务漂移**：开头有计划，后面跑偏；
- **上下文爆炸**：工具返回长文本，几轮后消息过大；
- **结果不可追溯**：结论有了，但证据文件难追；
- **子任务互相污染**：多个子问题混在同一上下文；
- **风险不可控**：副作用操作缺少统一边界。

Deep Agents 的价值，不是替你“想答案”，而是给模型更稳定的**工作环境**。

## 核心概念（必须先统一）

### 1) 什么是 Agent Harness

官方把 `deepagents` 定位为 **agent harness**：底层仍是工具调用循环，但自带一批对长任务很关键的能力，如规划、文件工具、子代理、记忆、权限、人审等。

你可以把它理解成：**模型负责推理，harness 负责执行环境与运行时秩序**。  
这层区分很重要：效果不好时，才能判断问题来自“模型能力”还是“执行系统设计”。

### 2) Deep Agents 与 LangChain 的关系

- **LangChain** 提供通用构建块（模型抽象、工具接口、链与代理组件）；
- **Deep Agents** 构建在这些抽象之上，提供“开箱就能跑复杂任务”的默认机制。

所以 Deep Agents 不是和 LangChain 对立，而是站在 LangChain 之上做了更强的“默认工程化”。

### 3) Deep Agents 与 LangGraph 的关系

官方语义下，Deep Agents 使用 **LangGraph runtime** 提供持久执行、流式、检查点、人审中断恢复等能力。

对学习顺序的影响是：你**可以不先手写** LangGraph 图就先用 Deep Agents；但要知道它并非“黑盒魔法”，很多行为依托图运行时语义（如 thread/checkpoint）。

## 最小心智模型（先粗后细）

下面是本仓库建议你牢记的第一张图：

```text
用户目标
    |
    v
模型规划与决策
    |
    +---> 输出结果 -----------------------> 结束
    |
    +---> 调用工具或内置能力
            |
            v
        结果写回消息与状态
            |
            v
        目标已完成? --(否)---> 回到「模型规划与决策」
            |
            +--(是)---> 输出结果 ------------> 结束
```

对这张图的理解：Deep Agents **没有改变循环本质**（仍是模型-工具-写回-继续），改变的是循环中的能力和可控性。

## 状态与配置落点（本章级别）

本章偏概念，但仍要知道“配置最终落到哪里”。下面是入门常见落点表（字段以官方当前 API 为准）：

| 类别 | 常见落点 | 在后续哪章展开 |
|------|----------|----------------|
| 模型 | `create_deep_agent(model=...)` | s03 |
| 自定义工具 | `create_deep_agent(tools=[...])` | s03/s08 |
| 默认行为约束 | `system_prompt`（可覆盖默认提示） | s08 |
| 规划/文件/子代理等内置能力 | Harness 默认能力（由中间件与运行时提供） | s04-s06 |
| 记忆 | `memory=[...]` + backend/store | s07 |
| 执行环境 | `backend=...`（State/Filesystem/Store/Sandbox） | s09 |
| 人审与中断 | `interrupt_on=...` + `checkpointer` | s10 |
| 观测追踪 | `LANGSMITH_*` 环境变量 | s11 |

本章不要求你背 API，只要记住：**每个机制都对应可定位的配置面**。

## 什么时候该用 Deep Agents，什么时候不该用

### 建议使用 Deep Agents 的场景

- 任务天然多步、需要中间工件（文件/报告/脚本）；
- 任务跨较长会话，且会出现上下文膨胀；
- 需要明确权限、人审或可审计的执行轨迹；
- 你希望少写底层胶水，先用一套合理默认值快速启动。

### 暂时不建议使用 Deep Agents 的场景

- 你只做一次简单问答（单轮、无工具、无状态）；
- 你已经有稳定的 LangGraph 工作流，并且需要完全定制每个节点；
- 你的系统对“可解释固定流程”要求高于“代理自主规划”。

这不代表 Deep Agents“不好”，只是强调**工具与任务复杂度匹配**。

## 最小实践（本章可执行）

你可以在 5-10 分钟内完成本章实践，目标是建立正确入口。

以下为**教学示意**（不要求本机已配模型 key），对应 s03 将要出现的真实 API 形状；正式可运行代码见 [`agents/s03_minimal_agent.py`](../../agents/s03_minimal_agent.py)。

```python
# 概念对齐：harness = create_deep_agent(...) 返回的「可调用代理」
# 真实 import 与工具定义见 s03；此处只展示循环在代码里的落点。

agent = create_deep_agent(
    model="provider:model-with-tool-calling",
    tools=[...],  # 业务工具或后续章节内置能力
)
result = agent.invoke({"messages": [{"role": "user", "content": "..."}]})
final = result["messages"][-1].content
```

### Step 1：读官方总览页

先读官方总览，重点看三处：定位（harness）、核心能力、何时使用。

- [Deep Agents overview](https://docs.langchain.com/deepagents)

### Step 2：在本仓库跑环境自检

在仓库根目录执行：

```bash
python agents/s02_env_check.py
```

预期现象：

- 能看到 Python 版本与 `deepagents` 安装状态；
- 如果没配 API key，会看到清晰的缺失提示（这是正常的）。

### Step 3：确认下一章入口

你现在不需要直接写 `create_deep_agent`，先进入：

- [`s02-environment-and-install.md`](./s02-environment-and-install.md)：补齐运行条件；
- 然后进 [`s03-create-deep-agent-minimal.md`](./s03-create-deep-agent-minimal.md)：跑第一条最小代理路径。

## 回接主循环（预习）

后续每一章都可以用同一个问题自检：

> “这个新机制究竟改了循环中的哪一步？”

例如：

- s04（规划）主要改“模型如何组织下一步动作”；
- s05（文件工具）主要改“写回后保留什么在热上下文里”；
- s10（人审）主要改“工具调用是否立刻执行，还是等待批准”。

坚持这条自检问题，就不容易被术语淹没。

## 常见误区（教程级）

1. **误区：Deep Agents = 只能做 research agent。**  
   纠正：Research 只是典型场景；本质是面向复杂多步任务的通用 harness。

2. **误区：用了 Deep Agents，就不需要懂工具设计。**  
   纠正：工具签名、输出规模、错误信息质量，仍直接决定效果。

3. **误区：不学 LangGraph，就无法使用 Deep Agents。**  
   纠正：你可以先用 Deep Agents，但要理解其运行时语义来自 LangGraph。

4. **误区：默认能力很多，所以可以跳过权限与人审。**  
   纠正：默认能力不是默认安全策略。涉及副作用操作时必须在 s09/s10 收紧。

5. **误区：Deep Agents 一定优于 LangGraph 或 LangChain。**  
   纠正：三者定位不同。复杂 agent、需要高默认值时选 Deep Agents；若要极致流程控制，LangGraph 常更合适。

## 本章小结（一句话版）

**Deep Agents 是“同一工具循环”的工程化增强版：模型负责推理，harness 负责让复杂任务在可控环境里稳定执行。**

## 官方延伸阅读

- [Deep Agents overview](https://docs.langchain.com/deepagents)
- [Quickstart](https://docs.langchain.com/oss/python/deepagents/quickstart)
- [Frameworks, runtimes, and harnesses](https://docs.langchain.com/oss/python/concepts/products)

## 与下一章（s02）的差异

| s01 | s02 |
|-----|-----|
| 定位与边界：先搞清“是什么、何时用” | 运行条件：把环境与 API key 配到可复现实验状态 |

## 工程补充：s01 的执行链路定位

```text
业务目标
    |
    v
是否选 Deep Agents harness
    |
    v
是否需要长任务运行时能力
    |
    v
s02 环境前置
```

s01 不直接解决“如何编码”，而是定义技术选型边界，避免在错误抽象层投入成本。

## 配置落点速记（为 s02 准备）

- 模型能力要求：支持 tool calling 的 provider:model。
- 运行模式：先 SDK 最小链路，再决定是否接 CLI 或服务化。
- 团队约束：明确哪些任务必须有权限、人审、追踪。

## 生产建议与下一章衔接

- 在立项评审阶段完成“是否用 Deep Agents”决策表，避免中途重构。
- 把 `s02` 当作上线前最小门槛：没有可复现环境，后续章节都不稳定。
