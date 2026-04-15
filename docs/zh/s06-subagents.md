# s06：子代理（Subagents）

**章节 ID**：`s06` | **阶段**：B | **前置**：s05 | **对应示例（Phase 2）**：`agents/s06_subagent_delegate.py`

> 预计用时：25-40 分钟
> 完成标准：能用 3-5 句话说清本章新增机制、配置落点，并完成本章最小实践。


## 本章解决什么问题

当任务复杂到“主代理一边规划一边执行还要做深挖”时，单一上下文会迅速臃肿。  
s06 解决的是：**把子问题委托到独立上下文执行**，让主代理保持干净可控。

这一章的目标不是并发优化，而是理解“上下文边界设计”：

- 什么任务该拆给子代理；
- 子代理和“再调一次模型”本质区别在哪；
- 如何避免把子代理变成新的混乱来源。

## 核心概念

### 1) 子代理首先是“上下文边界”

子代理的核心价值不是“听起来高级”，而是给子任务一个独立消息面：  
主代理不必携带所有中间细节，只消费子代理回传的关键信息。

### 2) 子代理不等于普通函数调用

你当然可以自己写“主函数里再调一次模型”，但 Deep Agents 子代理额外提供：

- 与主代理一致的 agent runtime 语义；
- 子代理级提示词、工具集合、模型（可选覆盖）；
- 更清晰的任务路由与后续权限收敛空间。

### 3) 何时该拆子代理

建议拆分的典型信号：

- 子任务有独立目标与验收标准；
- 子任务会产生大量中间过程，不宜污染主上下文；
- 子任务需要专用工具集合（例如专门检索工具）。

不建议拆分的情况：  
只有一步动作、没有上下文负担，拆分反而增加复杂度。

## 状态与配置

| 类别 | 落点 | 本章关注点 |
|------|------|------------|
| 子代理定义 | `subagents=[{...}]` | `name`/`description`/`system_prompt`/`tools` 最小集 |
| 主代理路由策略 | 主 `system_prompt` | 明确“什么任务优先委托给子代理” |
| 子代理工具面 | 子代理 `tools` | 工具收敛，避免把主代理全部工具无脑下放 |
| 结果回传 | `result["messages"]` | 关注主代理最终输出是否体现子代理产出 |

本仓库示例同时提供两种路径：

- 有 `TAVILY_API_KEY`：研究型子代理；
- 无 key：离线 `fact_stub` 子代理。

## 最小实践

以下为**教学摘录**（离线分支），与 [`agents/s06_subagent_delegate.py`](../../agents/s06_subagent_delegate.py) 中无 `TAVILY_API_KEY` 时的结构一致；联网分支见完整脚本。

```python
from deepagents import create_deep_agent
from langchain_core.tools import tool
from agents._util import default_model, require_model_env

require_model_env()
# 先确认模型环境变量，避免把环境错误误判为逻辑错误。

@tool
def fact_stub(topic: str) -> str:
    """Return a short teaching stub (offline)."""
    return f"STUB[{topic}]: offline teaching fact; replace with real tools in production."

research_subagent = {
    "name": "fact-agent",
    "description": "Use for short canned facts when offline.",
    "system_prompt": "Call fact_stub once with the user's topic and return its output verbatim.",
    "tools": [fact_stub],
}

# 装配最小 agent：模型 + 工具/子代理 + 策略。
agent = create_deep_agent(
    model=default_model(),
    tools=[],
    subagents=[research_subagent],
    system_prompt=(
        "You coordinate work. Prefer delegating research-style questions to the subagent "
        "instead of answering from memory when a subagent is available."
    ),
)
# 通过 messages 触发一次完整执行回合。
result = agent.invoke(
    {"messages": [{"role": "user", "content": "Delegate to fact-agent with topic=DeepAgentsHarness"}]}
)
# 读取最后一条消息作为当前回合输出。
print(result["messages"][-1].content)
```

### Step 1：运行示例

```bash
python agents/s06_subagent_delegate.py
```

**完整脚本**（含 Tavily 研究子代理分支）：[`agents/s06_subagent_delegate.py`](../../agents/s06_subagent_delegate.py)

### Step 2：观察委托行为

你需要重点判断：

- 主代理是否表现出“优先委托”而不是直接凭记忆回答；
- 子代理是否使用了它自己的工具/提示词；
- 最终输出是否更聚焦（而不是把所有中间过程回灌给主代理）。

### Step 3：可选对照实验

把主代理 prompt 中“Prefer delegating ...”改弱或移除，再跑一次。  
比较两次输出，体会“有无明确路由策略”的差异。

## 回接主循环

回接主循环时，可以这样理解：

1. 主代理收到任务并决定是否委托；
2. 若委托，则触发子代理执行其内部工具循环；
3. 子代理返回结果摘要或结论；
4. 主代理基于回传内容继续下一步或收尾。

变化点不在“循环是否存在”，而在“循环层级与上下文边界”。

## 常见误区

1. **把子代理当并行性能按钮。**  
   纠正：子代理首先是上下文隔离机制，不是默认并行提速器。

2. **子任务很小也硬拆子代理。**  
   纠正：拆分有调度成本，只有在隔离收益明显时才值得。

3. **主代理与子代理工具面完全一样。**  
   纠正：应按职责收敛工具，减少误调用和风险面。

4. **忽略子代理安全边界。**  
   纠正：子代理同样需要权限策略与人审设计（见 s10）。

## 官方延伸阅读

- [Deep Agents overview](https://docs.langchain.com/deepagents)
- [Customization](https://docs.langchain.com/oss/python/deepagents/customization)
- [Subagents](https://docs.langchain.com/oss/python/deepagents/subagents)

## 与下一章（s07）的差异

| s06 | s07 |
|-----|-----|
| 同一会话内做上下文隔离与委托 | 跨会话保存稳定偏好与知识（长期记忆） |

## 工程补充：子代理委托链路

```text
主代理任务
    |
    v
是否委托子任务
    |
    v
子代理隔离执行
    |
    v
压缩结果回传主代理
    |
    v
主代理继续
```

## 配置落点速记

- 子代理的工具面应小于主代理，按职责最小化授权。
- 子代理返回建议以摘要/结构化结果为主，避免回传巨量上下文。
- 委托规则要稳定：哪些任务必须分派，哪些保持主代理执行。

## 生产建议与下一章衔接

- 把“委托准则 + 回传格式”写成约定，防止任务拆分随意化。
- 进入 `s07` 前，先区分“会话内隔离”与“跨会话记忆”这两类状态。
