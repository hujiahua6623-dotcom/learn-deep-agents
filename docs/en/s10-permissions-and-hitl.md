# s10: Permissions and Human-in-the-loop

**Chapter ID**: `s10` | **Stage**: `C` | **Prerequisites**: `s09` | **Mapped Example**: `agents/s10_hitl_stub.py`

> Estimated effort: 30-45 minutes
> Done when: you can configure and explain execution gates (`permissions`, `interrupt_on`, checkpointed resume path).

## Problem This Chapter Solves

Model intent should not directly produce sensitive side effects. Governance gates are required.

## Core Concepts

- Permissions: hard policy boundaries.
- HITL: interruption/approval/resume workflow.
- Their responsibilities are complementary, not interchangeable.

## State and Configuration Surface

- `interrupt_on={...}`
- `checkpointer=MemorySaver()` (resume prerequisite)
- `thread_id` continuity for interruption recovery
- permission rules for tool/path control

## Minimal Practice

Teaching excerpt aligned with [`agents/s10_hitl_stub.py`](../../agents/s10_hitl_stub.py) (first `invoke` + wiring; `Command(resume=...)` path omitted).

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
# Assemble the agent: model + tools/subagents + policy.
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
# If __interrupt__ appears, resume with LangGraph HITL patterns (see full script).
```

Full script: [`agents/s10_hitl_stub.py`](../../agents/s10_hitl_stub.py)

```bash
python agents/s10_hitl_stub.py
AUTO_APPROVE_HITL=1 python agents/s10_hitl_stub.py
```

Observe interruption presence and resumed completion path.

## How It Reconnects To The Main Loop

At sensitive tool stage: policy check -> optional interrupt -> human decision -> execution or rejection -> writeback.

## Common Mistakes

- Relying on prompt text as a security policy.
- Enabling HITL without checkpointer.
- Approving everything and calling it governance.

## Official Reading

- [Permissions](https://docs.langchain.com/oss/python/deepagents/permissions)
- [Human-in-the-loop](https://docs.langchain.com/oss/python/deepagents/human-in-the-loop)

## Next

Continue to [s11-observability-langsmith.md](./s11-observability-langsmith.md).

## Engineering Add-on

```text
ToolIntent
    |
    v
PermissionRuleMatch
    |
    v
HITLGate
    |
    v
ApproveOrDeny
    |
    v
ResumeOrStop
```

Design governance as executable policy plus recoverable interruption, not prompt text.
