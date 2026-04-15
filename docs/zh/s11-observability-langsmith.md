# s11：可观测性（LangSmith）

**章节 ID**：`s11` | **阶段**：C | **前置**：s03（可与 s08–s10 交叉） | **对应示例（Phase 2）**：`agents/s11_trace_invoke.py`

> 预计用时：30-45 分钟
> 完成标准：能用 3-5 句话说清本章新增机制、配置落点，并完成本章最小实践。


## 本章解决什么问题

解决“代理为什么这样做、卡在哪里、怎么稳定迭代”。

在多工具、长链路、有人审中断的场景里，只看最终回答几乎无法定位问题。  
s11 的目标是建立可重复的观测闭环：每次模型决策、工具调用、失败分支都可追踪。

## 核心概念

### 1) Tracing 是“行为证据链”

Tracing 不只是日志打印，而是把一次运行拆成可检查的步骤：

- 输入消息；
- 模型输出；
- 工具调用参数与结果；
- 中断/恢复事件；
- 最终输出。

### 2) 观测不改变结果，但改变迭代速度

很多“模型变笨了”的问题，本质是工具异常、提示冲突或权限阻断。  
有 tracing 后，你可以快速定位是“决策问题”还是“执行问题”。

### 3) 与前几章的关系

- s08：看 prompt 改动是否真的改变工具调用行为；
- s09：看 backend 错误发生在哪一步；
- s10：看 HITL 中断与恢复是否按预期执行。

## 状态与配置

| 环境变量（常见） | 说明 |
|------------------|------|
| `LANGSMITH_TRACING` | 开启追踪（以官方文档为准） |
| `LANGSMITH_API_KEY` | 项目密钥 |

本仓库示例策略：

- 若检测到 `LANGSMITH_API_KEY`，自动设 `LANGSMITH_TRACING=true`；
- 若未配置 key，脚本仍可运行，只是没有云追踪记录。

## 最小实践

以下为**教学摘录**，与 [`agents/s11_trace_invoke.py`](../../agents/s11_trace_invoke.py) 一致（省略 `sys.path`；若已配置 `LANGSMITH_API_KEY`，脚本会 `setdefault("LANGSMITH_TRACING","true")`）。

```python
import os

from deepagents import create_deep_agent
from agents._util import default_model, load_dotenv, require_model_env

load_dotenv()
require_model_env()

if os.environ.get("LANGSMITH_API_KEY"):
    os.environ.setdefault("LANGSMITH_TRACING", "true")

def ping() -> str:
    """Cheap tool for a trace span."""
    return "pong"

# 装配最小 agent：模型 + 工具/子代理 + 策略。
agent = create_deep_agent(model=default_model(), tools=[ping])
# 通过 messages 触发一次完整执行回合。
result = agent.invoke(
    {"messages": [{"role": "user", "content": "Call the ping tool once and report."}]}
)
# 读取最后一条消息作为当前回合输出。
print(result["messages"][-1].content)
```

### Step 1：运行示例

```bash
python agents/s11_trace_invoke.py
```

**完整脚本**：[`agents/s11_trace_invoke.py`](../../agents/s11_trace_invoke.py)

### Step 2：分别验证两种状态

1. **未配置 `LANGSMITH_API_KEY`**：脚本本地可跑，但提示未开启云追踪；
2. **已配置 key**：脚本提示 tracing 已启用，可在 LangSmith 查看调用链。

### Step 3：和 s03/s10 串联验证

- 再跑一次 `s03_minimal_agent.py` 看最小工具链；
- 跑 `s10_hitl_stub.py` 看中断/恢复事件；
- 在 LangSmith 中对比不同章节的运行轨迹差异。

参考官方：

- [Deep Agents overview](https://docs.langchain.com/deepagents)
- [LangSmith 平台](https://www.langchain.com/langsmith-platform)

## 回接主循环

观测不会改变循环逻辑，但会给循环“可解释性”：

1. 模型为何做这个决策；
2. 工具是否按预期执行；
3. 错误发生在决策前、执行中还是恢复后。

因此，s11 是把“会跑代理”升级为“会调代理”。

## 常见误区

1. **只看最终回答，不看中间轨迹。**  
   纠正：代理问题多数发生在中间步骤，不在最后一句话。

2. **把敏感数据全量打进日志/追踪。**  
   纠正：追踪也要遵守隐私与最小暴露原则。

3. **排错时一次改很多变量。**  
   纠正：建议“单变量改动 + tracing 对比”，避免误判。

4. **有 tracing 但没有固定排错顺序。**  
   纠正：先看工具失败，再看 prompt 冲突，最后看模型与参数选择。

## 官方延伸阅读

- [LangSmith 平台](https://www.langchain.com/langsmith-platform)
- [Deep Agents overview](https://docs.langchain.com/deepagents)
- [Quickstart](https://docs.langchain.com/oss/python/deepagents/quickstart)

## 与下一章（s12）的差异

| s11 | s12 |
|-----|-----|
| SDK 侧“如何调试与验证” | CLI 侧“如何日常使用与如何做框架选型” |

## 工程补充：观测闭环

```text
运行任务
    |
    v
采集轨迹
    |
    v
定位失败节点
    |
    v
单变量修复
    |
    v
重跑并对比
```

## 配置落点速记

- `LANGSMITH_*` 环境变量应和运行入口一致配置。
- 观测重点包括：工具调用参数、失败类型、审批中断点、恢复路径。
- 评估策略应与业务目标绑定，避免只看“是否有轨迹”。

## 生产建议与下一章衔接

- 固化一套“先轨迹后猜测”的排障流程，减少无效试错。
- 进入 `s12` 时，将观测成本与运维复杂度纳入框架选型标准。
