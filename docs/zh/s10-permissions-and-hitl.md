# s10：权限与人审（Permissions & HITL）

**章节 ID**：`s10` | **阶段**：C | **前置**：s09 | **对应示例（Phase 2）**：`agents/s10_hitl_stub.py`

> 预计用时：30-45 分钟
> 完成标准：能用 3-5 句话说清本章新增机制、配置落点，并完成本章最小实践。


## 本章解决什么问题

把“模型想做什么”和“系统真的允许做什么”分开。  
这一章是 Deep Agents 工程化里最关键的安全边界之一：

- 权限规则（Permissions）决定哪些动作可执行；
- 人审中断（HITL）决定哪些动作必须先过人类确认。

如果没有这层闸门，前面学到的强能力（工具、后端、子代理）会变成高风险面。

## 核心概念

### 1) 权限是“默认拒绝 + 明确放行”的策略层

提示词里的“请谨慎”不是权限策略。  
权限要落在可执行规则上，例如按工具、路径、操作类型做 allow/deny 控制。

### 2) HITL 是“中断-决策-恢复”的运行时机制

HITL 不是弹窗 UX，而是运行时语义：  
代理在敏感工具调用前中断，等待人工决策（approve/reject/edit），再恢复执行。

### 3) 权限与 HITL 的分工

- 权限：系统级“硬边界”（能不能做）；
- HITL：流程级“人工复核点”（要不要现在做）。

两者协同，才能实现既可用又可控。

## 状态与配置

| 类别 | 落点 | 本章关注点 |
|------|------|------------|
| 人审开关 | `interrupt_on={...}` | 指定哪些工具触发中断 |
| 恢复能力 | `checkpointer=...`（如 `MemorySaver`） | 无 checkpointer 无法恢复中断流 |
| 会话定位 | `configurable.thread_id` | 保证中断与恢复对同一线程生效 |
| 权限策略 | `permissions=...`（官方语义） | 与后端能力联动，防止越界操作 |

本仓库示例 `s10_hitl_stub.py` 聚焦 HITL 主流程：  
`interrupt_on + MemorySaver + Command(resume=...)`。

## 最小实践

以下为**教学摘录**，与 [`agents/s10_hitl_stub.py`](../../agents/s10_hitl_stub.py) 的首次 `invoke` 与装配部分一致（省略 `load_dotenv`、可选 `AUTO_APPROVE_HITL` 分支；恢复时用 `Command(resume=...)` 见脚本）。

```python
from deepagents import create_deep_agent
from langchain_core.tools import tool
from langgraph.checkpoint.memory import MemorySaver

from agents._util import default_model, require_model_env

@tool
def risky_action(payload: str) -> str:
    """Pretend sensitive side effect (teaching only)."""
    return f"executed:{payload}"

require_model_env()

checkpointer = MemorySaver()
# 装配最小 agent：模型 + 工具/子代理 + 策略。
agent = create_deep_agent(
    model=default_model(),
    tools=[risky_action],
    interrupt_on={"risky_action": True},
    checkpointer=checkpointer,
)
cfg = {"configurable": {"thread_id": "learn-deep-agents-hitl-demo"}}
first = agent.invoke(
    {
        "messages": [
            {
                "role": "user",
                "content": "Call risky_action exactly once with payload=demo",
            }
        ]
    },
    config=cfg,
)
# 若出现 __interrupt__，需按 LangGraph HITL 文档用 Command(resume=...) 或本脚本 AUTO_APPROVE_HITL 分支继续
```

### Step 1：运行示例

```bash
python agents/s10_hitl_stub.py
```

**完整脚本**（含 `Command(resume=...)` 与 `AUTO_APPROVE_HITL`）：[`agents/s10_hitl_stub.py`](../../agents/s10_hitl_stub.py)

预期现象：

- 首次调用会在 `risky_action` 前中断；
- 终端提示你需要批准或恢复执行。

### Step 2：非交互验证（可选）

```bash
AUTO_APPROVE_HITL=1 python agents/s10_hitl_stub.py
```

这样脚本会自动发送 `Command(resume={"decisions":[{"type":"approve"}]})`，完成闭环。

### Step 3：再读官方权限与 HITL 文档

把示例和官方规则语义对齐：

- [Permissions](https://docs.langchain.com/oss/python/deepagents/permissions)
- [Human-in-the-loop](https://docs.langchain.com/oss/python/deepagents/human-in-the-loop)

## 回接主循环

s10 对循环的影响发生在“工具调用前后”：

1. 模型决定调用某敏感工具；
2. 权限层先判断是否允许；
3. 若需 HITL，则进入中断等待人工决策；
4. 决策后继续执行或拒绝；
5. 结果写回消息并进入下一轮。

所以 s10 改变的是**执行控制语义**，而非模型推理本身。

## 常见误区

1. **只在 prompt 里写“不要做危险操作”。**  
   纠正：必须有可执行权限规则，prompt 只能做软约束。

2. **启用 HITL 但没配置 checkpointer。**  
   纠正：没有 checkpoint，就没有可恢复的中断流程。

3. **所有工具都要求人工批准。**  
   纠正：会严重拖慢流程，应只对高风险动作开启。

4. **有审批但无审计与复盘。**  
   纠正：应保留批准轨迹，便于安全审查与故障分析。

## 官方延伸阅读

- [Permissions](https://docs.langchain.com/oss/python/deepagents/permissions)
- [Human-in-the-loop](https://docs.langchain.com/oss/python/deepagents/human-in-the-loop)
- [Customization](https://docs.langchain.com/oss/python/deepagents/customization)

## 与下一章（s11）的差异

| s10 | s11 |
|-----|-----|
| 执行前控制：是否允许做、何时批准做 | 执行后观察：做了什么、为什么做、哪里失败 |

## 工程补充：权限与审批链路

```text
工具调用意图
    |
    v
权限规则匹配
    |
    v
是否触发人审
    |
    v
批准或拒绝
    |
    v
继续执行或中止
```

## 配置落点速记

- 权限规则需要覆盖高风险工具、参数模式和上下文条件。
- HITL 依赖可恢复状态（checkpointer/thread），否则无法安全续跑。
- 审批结论应可追溯，便于合规审计与问题复盘。

## 生产建议与下一章衔接

- 先以“最小高风险工具集”启用审批，逐步扩大覆盖范围。
- 进入 `s11` 时，把审批事件作为 tracing 的重点观测节点。
