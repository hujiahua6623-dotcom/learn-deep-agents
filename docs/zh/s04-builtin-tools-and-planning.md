# s04：内置工具与规划（Planning）

**章节 ID**：`s04` | **阶段**：B | **前置**：s03 | **对应示例（Phase 2）**：`agents/s04_planning_tools.py`

> 预计用时：25-40 分钟
> 完成标准：能用 3-5 句话说清本章新增机制、配置落点，并完成本章最小实践。


## 本章解决什么问题

理解 Deep Agents 为什么在“多步任务”里比裸循环更稳：  
它不是只靠 prompt 说“请先规划”，而是通过内置规划能力（如 `write_todos`）把计划变成可被执行循环消费的结构。

本章要让你掌握两件事：

1. 规划在 Deep Agents 中是“工具化能力”，不是纯文本口号；
2. 规划如何和你自己的工具（如 `internet_search`）协同，形成可跟踪任务路径。

## 核心概念

### 1) Planning as a tool

在 Deep Agents 语义里，规划能力不是“助手说一句计划”，而是通过内置工具（官方文档中常见为 `write_todos`）把目标拆成步骤并持续更新。

这意味着你能观察到：

- 何时创建计划；
- 何时修改计划；
- 后续工具调用是否在执行计划中的某一步。

### 2) 规划与工具协同，不是替代关系

规划并不替你完成外部动作。  
真实动作仍通过工具执行（搜索、读写文件、命令等），规划负责“先后次序、阶段目标、收敛节奏”。

### 3) 规划失败常见原因

- 目标本身太宽泛，缺少可交付定义；
- 自定义 prompt 过度压缩，导致模型跳过分步；
- 工具返回过于嘈杂，模型难以维护步骤状态。

## 状态与配置

| 类别 | 落点 | 本章关注点 |
|------|------|------------|
| 内置规划能力 | Harness 默认能力 | 观察是否出现规划相关工具调用 |
| 自定义工具 | `tools=[...]` | 与规划并行协作，不互相覆盖 |
| 系统提示 | `system_prompt` | 可引导“先规划再执行”，但不要破坏默认机制 |
| 运行轨迹 | `result["messages"]` / LangSmith | 查看计划步骤是否驱动后续动作 |

在本仓库示例里：

- 有 `TAVILY_API_KEY`：走“检索 + 规划”分支；
- 无 `TAVILY_API_KEY`：走“离线规划练习”分支，仍可观察分步行为。

## 最小实践

以下为**教学摘录**，结构与 [`agents/s04_planning_tools.py`](../../agents/s04_planning_tools.py) 一致：有 `TAVILY_API_KEY` 时走检索分支，否则走离线 `write_todos` 练习分支（省略 `internet_search` 的 Tavily 细节与 import）。

```python
import os

from deepagents import create_deep_agent
from agents._util import default_model, require_model_env

require_model_env()

if os.environ.get("TAVILY_API_KEY"):
    # 装配最小 agent：模型 + 工具/子代理 + 策略。
agent = create_deep_agent(
        model=default_model(),
        tools=[internet_search],  # 完整定义见脚本
        system_prompt="You are an expert researcher...",
    )
    query = "What is LangGraph in one paragraph of facts?"
else:
    # 装配最小 agent：模型 + 工具/子代理 + 策略。
agent = create_deep_agent(
        model=default_model(),
        tools=[],
        system_prompt=(
            "You are a planning tutor. For each user task, call write_todos first "
            "to list 3–5 concrete steps, then briefly explain the plan. "
            "Do not claim to browse the web."
        ),
    )
    query = "Plan how to organize a weekly study schedule for Deep Agents (no web)."

# 通过 messages 触发一次完整执行回合。
result = agent.invoke({"messages": [{"role": "user", "content": query}]})
# 读取最后一条消息作为当前回合输出。
print(result["messages"][-1].content)
```

### Step 1：运行示例

```bash
python agents/s04_planning_tools.py
```

**完整脚本**（含 Tavily 分支与类型注解）：[`agents/s04_planning_tools.py`](../../agents/s04_planning_tools.py)

### Step 2：观察两个分支

1. **离线分支（默认）**  
   未配置 `TAVILY_API_KEY` 时，代理会做本地规划任务。  
   目标：确认它仍能先分步再输出。

2. **联网分支（可选）**  
   配置 `TAVILY_API_KEY` 后，运行研究型查询。  
   目标：确认“规划 -> 搜索 -> 汇总”链路更明显。

### Step 3：检查规划是否真的参与了执行

最低标准不是“回答看起来像有条理”，而是你能说出：

- 代理有没有先拆步骤；
- 后续动作是否和步骤有对应关系。

参考官方说明：

- [Quickstart](https://docs.langchain.com/oss/python/deepagents/quickstart)（How does it work）

## 回接主循环

规划能力与普通工具一样进入循环：

1. 模型判断当前是否需要更新任务计划；
2. 调用规划工具写入或更新步骤；
3. 规划结果写回消息与状态；
4. 下一轮模型根据新计划决定调用哪个业务工具；
5. 最终汇总输出。

所以 s04 改变的不是循环形状，而是“循环每一步的组织能力”。

## 常见误区

1. **把 todo 只当 UI 展示。**  
   纠正：在 harness 里它是控制面的一部分，会影响后续执行。

2. **提示词写了“简短回答”，结果把规划挤没了。**  
   纠正：要区分“输出简短”和“执行过程不分步”。

3. **只看最终答案，不看中间动作。**  
   纠正：规划类机制要看轨迹，不仅看结论。

4. **把规划当万能能力，不给工具。**  
   纠正：规划只决定“怎么做”，不替代“做什么”的工具动作。

## 官方延伸阅读

- [Quickstart](https://docs.langchain.com/oss/python/deepagents/quickstart)
- [Deep Agents overview](https://docs.langchain.com/deepagents)
- [Customization](https://docs.langchain.com/oss/python/deepagents/customization)

## 与下一章（s05）的差异

| s04 | s05 |
|-----|-----|
| 规划与步骤跟踪：回答“先做什么” | 文件系统与上下文卸载：回答“信息放哪里” |

## 工程补充：规划与执行协同流

```text
任务目标
    |
    v
write_todos 规划
    |
    v
按步骤调用工具
    |
    v
结果写回
    |
    v
必要时重规划（可回到规划）
```

## 配置落点速记

- 规划能力依赖模型与工具可用性，不是独立“魔法”模块。
- 关注中间轨迹：todo 的创建、更新、完成状态是否一致。
- 遇到联网/外部工具波动时，优先观察规划是否发生降级。

## 生产建议与下一章衔接

- 在团队中明确 todo 粒度标准（过粗不可执行，过细成本过高）。
- 进入 `s05` 时，用文件层承接大块中间结果，避免把 todo 当内容仓库。
