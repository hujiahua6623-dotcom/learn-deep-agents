# s03：最小 Deep Agent（create_deep_agent + invoke）

**章节 ID**：`s03` | **阶段**：A | **前置**：s02 | **对应示例（Phase 2）**：`agents/s03_minimal_agent.py`

> 预计用时：20-30 分钟
> 完成标准：能用 3-5 句话说清本章新增机制、配置落点，并完成本章最小实践。


## 本章解决什么问题

把“环境可用”推进到“第一条代理链路可运行”。

这章的目标不是做复杂功能，而是让你亲手跑通最小路径：

- 定义一个工具；
- 用 `create_deep_agent(...)` 创建代理；
- 用 `invoke(...)` 发送用户消息并拿到结果。

只要这条最小路径打通，后续 s04-s11 都能被理解成“在这条路径上逐步叠能力”。

## 核心概念

### 1) `create_deep_agent` 是“装配点”

`create_deep_agent` 可以理解为代理装配工厂。  
你把 `model`、`tools`（以及后续章节会用到的 prompt、memory、backend 等）交给它，它会返回可调用的代理对象。

在 s03 里我们只用最小参数：

- `model=...`
- `tools=[...]`

先控制变量，后面再叠高级配置。

### 2) `invoke` 是“执行入口”

最小调用形状（和官方一致）：

```python
agent.invoke({"messages": [{"role": "user", "content": "..."}]})
```

关键点：

- 输入以 `messages` 为中心；
- 返回值仍是状态字典，你通常从 `result["messages"][-1]` 取最终 assistant 回复；
- 内部可能会发生多轮工具调用，但外部仍是一次 `invoke`。

### 3) 工具是代理“可行动作”

没有工具，代理只能文本回答；有工具后，代理才有机会执行“外部动作”。  
s03 使用一个最小 stub 工具（`get_weather`）来验证路径，不引入联网变量，便于排错。

## 状态与配置

| 类别 | 落点 | s03 用法 |
|------|------|----------|
| 模型 | `create_deep_agent(model=...)` | 用仓库默认模型或 `DEEPAGENTS_MODEL` 覆盖 |
| 工具 | `tools=[callable_or_tool]` | 传入一个最小 Python 函数工具 |
| 输入消息 | `invoke({"messages":[...]})` | 至少一条 user 消息 |
| 输出消息 | `result["messages"]` | 用最后一条观察最终回答 |
| 环境变量 | `.env` / 系统环境 | 至少一项模型 key（见 s02） |

> API 细节以官方当前文档为准；本仓库示例重在“最小可跑”。

## 最小实践

以下为**教学摘录**，与 [`agents/s03_minimal_agent.py`](../../agents/s03_minimal_agent.py) 一致；仓库根需已配置模型 key（见 s02）。`default_model` / `require_model_env` 来自 `agents/_util.py`。

```python
from deepagents import create_deep_agent
from agents._util import default_model, require_model_env

require_model_env()
# 先确认模型环境变量，避免把环境错误误判为逻辑错误。

def get_weather(city: str) -> str:
    """Return a canned weather line for teaching (not a real API)."""
    return f"It's always sunny in {city}! (stub)"

# 装配最小 agent：模型 + 工具/子代理 + 策略。
agent = create_deep_agent(
    model=default_model(),
    tools=[get_weather],
)
# 通过 messages 触发一次完整执行回合。
result = agent.invoke(
    {"messages": [{"role": "user", "content": "What is the weather in San Francisco?"}]}
)
# 读取最后一条消息作为当前回合输出。
print(result["messages"][-1].content)
```

### Step 1：先确认环境（可选但建议）

```bash
python agents/s02_env_check.py
```

### Step 2：运行本仓库最小示例

```bash
python agents/s03_minimal_agent.py
```

**完整脚本**（含 `sys.path` 等）：[`agents/s03_minimal_agent.py`](../../agents/s03_minimal_agent.py) — 与上文摘录一一对应。

预期现象：

- 脚本输出一段 assistant 文本；
- 内容会引用 `get_weather` 的 stub 返回（例如 sunny/stub 字样）；
- 若缺少模型 key，会出现来自 `agents/_util.py` 的明确报错。

### Step 3：对照官方 Quickstart

再回看官方 Step 3-5（定义工具、创建 agent、运行），将你本地示例与官方字段一一对照：

- [Quickstart](https://docs.langchain.com/oss/python/deepagents/quickstart)

这样做的目的，是确保你不是“抄通了代码”，而是真的理解了调用形状。

## 回接主循环

你应该能口述这条最小主路径：

1. 用户消息进入 `messages`；
2. 模型判断是否需要调用工具；
3. 运行时执行工具并把结果写回消息流；
4. 模型据此继续推理；
5. 返回最终 assistant 回复。

s03 的意义就在于：你第一次把这条路径从“概念”变成“可运行事实”。

## 常见误区

1. **把 `invoke` 入参写成旧版格式。**  
   纠正：本教程统一使用 `{"messages":[...]}`，以官方 Deep Agents 文档为准。

2. **以为 `create_deep_agent` 和 `create_agent` 可直接互换。**  
   纠正：Deep Agents 有内置能力与默认策略，定位不同。

3. **工具函数没有文档字符串或签名含糊。**  
   纠正：即便是最小示例，也应给清晰输入输出语义，减少模型误用。

4. **示例跑不通就立即改业务代码。**  
   纠正：先检查 s02 环境项（key、依赖、模型字符串），再改逻辑。

5. **把 s03 当“完整代理模板”。**  
   纠正：s03 是最小路径，不含记忆、权限、人审、后端隔离，这些会在后续章节加。

## 官方延伸阅读

- [Quickstart](https://docs.langchain.com/oss/python/deepagents/quickstart)
- [Customization](https://docs.langchain.com/oss/python/deepagents/customization)
- [Deep Agents overview](https://docs.langchain.com/deepagents)

## 与下一章（s04）的差异

| s03 | s04 |
|-----|-----|
| 跑通最小代理调用路径 | 理解内置规划（如 `write_todos`）与工具协同机制 |

## 工程补充：s03 最小执行闭环

```text
输入 messages
    |
    v
模型推理
    |
    v
工具执行
    |
    v
结果写回 messages
    |
    v
返回最终响应
```

## 配置落点速记

- `create_deep_agent(model=..., tools=[...])`：定义最小能力面。
- `invoke({"messages":[...]})`：统一输入形状，便于后续 tracing 对齐。
- 工具签名与 docstring：直接影响模型的调用质量。

## 生产建议与下一章衔接

- 先为 s03 建立“最小可运行金样本”，后续章节回归都基于它。
- 进入 `s04` 时，把“能跑”升级为“能规划并可解释中间步骤”。
