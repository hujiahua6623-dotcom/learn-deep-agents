# s08：自定义提示与工具（Customization）

**章节 ID**：`s08` | **阶段**：C | **前置**：s03–s07 | **对应示例（Phase 2）**：`agents/s08_custom_prompt_tools.py`

> 预计用时：30-45 分钟
> 完成标准：能用 3-5 句话说清本章新增机制、配置落点，并完成本章最小实践。


## 本章解决什么问题

在你已经理解默认 harness 行为后，s08 解决“如何安全定制”：

- 改写 `system_prompt` 而不破坏核心机制；
- 加领域工具而不让代理动作面失控；
- 把“能跑”升级为“贴合业务目标”。

换句话说，s08 是从“学习 Deep Agents”走向“用 Deep Agents 做自己的事”的第一章。

## 核心概念

### 1) 默认提示不是包袱，而是基线

官方默认提示里包含了对规划、上下文管理、工具调用习惯的约束。  
自定义不是“全部推倒重写”，而是基于基线做有目标的增量调整。

### 2) Prompt 决定“思考策略”，工具决定“行动边界”

- `system_prompt` 主要影响模型如何规划、如何解释和何时调用工具；
- `tools=[...]` 决定模型实际上可以做哪些外部动作。

两者必须协同设计：  
只改 prompt 不改工具，或者只加工具不改行为约束，都会导致体验不稳定。

### 3) 领域工具要满足“可被模型可靠调用”

好的工具定义至少满足：

- 函数签名清楚；
- 文档字符串说明输入输出；
- 返回值尽量结构化或短文本，不制造上下文垃圾。

## 状态与配置

| 类别 | 落点 | 本章关注点 |
|------|------|------------|
| 系统提示 | `system_prompt=...` | 明确角色、目标、工具使用规则 |
| 自定义工具 | `tools=[...]` | 仅暴露任务需要的最小工具面 |
| 模型 | `model=...` | 保持与 s03 一致，先不引入多变量 |
| 后端/权限约束 | `backend` / `interrupt_on` / permissions | 本章先意识到风险，细节在 s09/s10 |

本仓库示例用 `word_count` 展示“最小领域工具 + 约束式提示词”。

## 最小实践

以下为**教学摘录**，与 [`agents/s08_custom_prompt_tools.py`](../../agents/s08_custom_prompt_tools.py) 一致。

```python
from deepagents import create_deep_agent
from langchain_core.tools import tool
from agents._util import default_model, require_model_env

require_model_env()
# 先确认模型环境变量，避免把环境错误误判为逻辑错误。

@tool
def word_count(text: str) -> int:
    """Return the number of whitespace-separated tokens."""
    return len(text.split())

# 装配最小 agent：模型 + 工具/子代理 + 策略。
agent = create_deep_agent(
    model=default_model(),
    tools=[word_count],
    system_prompt=(
        "You are a concise writing assistant. When the user pastes text, "
        "call word_count and report the count in one sentence."
    ),
)
sample = "deep agents handle planning context and delegation"
# 通过 messages 触发一次完整执行回合。
result = agent.invoke(
    {"messages": [{"role": "user", "content": f"Count words in: {sample}"}]}
)
# 读取最后一条消息作为当前回合输出。
print(result["messages"][-1].content)
```

### Step 1：运行示例

```bash
python agents/s08_custom_prompt_tools.py
```

**完整脚本**：[`agents/s08_custom_prompt_tools.py`](../../agents/s08_custom_prompt_tools.py)

它做了两件事：

1. 用 `@tool` 定义 `word_count`；
2. 用 `system_prompt` 要求代理优先调用该工具。

### Step 2：做一个对照实验

把 `system_prompt` 改成更模糊（例如删除“call word_count”），再跑一次。  
比较前后输出，你会看到：提示词具体性会直接影响工具调用稳定性。

### Step 3：映射到你的业务

给自己的业务写一个最小工具（例如“查询库存”“算报价”“提取关键词”），先只加 1 个工具，验证链路，再逐步扩展。

[Customization](https://docs.langchain.com/oss/python/deepagents/customization)

## 回接主循环

回接主循环时，s08 主要改变两点：

1. **模型先验**：`system_prompt` 改变模型在“是否规划/何时调用工具/如何输出”上的偏好；
2. **动作集合**：`tools` 改变模型可执行的外部动作空间。

但循环结构本身仍不变：模型决策 -> 工具执行 -> 结果写回 -> 下一轮。

## 常见误区

1. **提示里写“别用内置能力”，却又期待规划和文件管理。**  
   纠正：自定义要明确替代策略，不能只是否定默认行为。

2. **工具返回巨型未结构化对象。**  
   纠正：工具输出要“可消费”，否则会直接拖垮上下文质量。

3. **一次性把 10+ 工具都挂上。**  
   纠正：先最小工具集，确认调用行为稳定后再扩展。

4. **把安全问题留到最后。**  
   纠正：一旦工具具备副作用，必须同步规划 s09/s10 的后端与审批边界。

## 官方延伸阅读

- [Customization](https://docs.langchain.com/oss/python/deepagents/customization)
- [Deep Agents overview](https://docs.langchain.com/deepagents)
- [Quickstart](https://docs.langchain.com/oss/python/deepagents/quickstart)

## 与下一章（s09）的差异

| s08 | s09 |
|-----|-----|
| 行为策略与工具面（“想怎么做/能做什么”） | 执行后端与隔离面（“真正在哪做、风险如何控”） |

## 工程补充：定制策略闭环

```text
system_prompt 策略
    |
    v
工具面设计
    |
    v
执行结果
    |
    v
根据轨迹调优策略
```

## 配置落点速记

- `system_prompt` 负责行为边界，工具签名负责动作可执行性。
- 工具返回格式需要稳定，便于模型复用和观测分析。
- 定制策略应和权限策略联动，避免“提示允许但运行不允许”冲突。

## 生产建议与下一章衔接

- 先建立最小工具集，再按故障案例逐步扩展工具能力。
- 进入 `s09` 时，把每个高风险工具映射到具体 backend/sandbox 策略。
