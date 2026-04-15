# s07: Long-term Memory

**Chapter ID**: `s07` | **Stage**: `B` | **Prerequisites**: `s06` | **Mapped Example**: `agents/s07_memory_session.py`

> Estimated effort: 25-40 minutes
> Done when: you can separate thread state from persistent memory and explain scope design (agent/user).

## Problem This Chapter Solves

A useful assistant must keep stable preferences/constraints across sessions, not just within one thread.

## Core Concepts

- Long-term memory is not raw transcript replay.
- Memory scope (agent-scoped vs user-scoped) is foundational.
- Memory files and process artifacts have different purposes.

## State and Configuration Surface

- `memory=[...]`
- `StoreBackend` / `CompositeBackend` / `store`
- `namespace` factories and `thread_id` cross-thread validation

## Minimal Practice

Teaching excerpt aligned with [`agents/s07_memory_session.py`](../../agents/s07_memory_session.py) (`sys.path` omitted; seed text shortened).

```python
from deepagents import create_deep_agent
from deepagents.backends import CompositeBackend, StateBackend, StoreBackend
from deepagents.backends.utils import create_file_data
from langchain_core.utils.uuid import uuid7
from langgraph.store.memory import InMemoryStore

from agents._util import default_model, require_model_env

require_model_env()

namespace = ("learn-deep-agents-demo",)
store = InMemoryStore()
store.put(
    namespace,
    "/memories/preferences.md",
    create_file_data("## Response style\n- Default: keep answers under 60 words.\n"),
)

# Assemble the agent: model + tools/subagents + policy.
agent = create_deep_agent(
    model=default_model(),
    memory=["/memories/preferences.md"],
    backend=lambda rt: CompositeBackend(
        default=StateBackend(rt),
        routes={
            "/memories/": StoreBackend(rt, namespace=lambda _rt: namespace),
        },
    ),
    store=store,
)

# First session: update memory.
cfg1 = {"configurable": {"thread_id": str(uuid7())}}
agent.invoke(
    {
        "messages": [
            {
                "role": "user",
                "content": (
                    "Update /memories/preferences.md: prefer detailed explanations with code blocks. "
                    "Use the built-in file edit tools."
                ),
            }
        ]
    },
    config=cfg1,
)

# Second session: verify cross-thread memory read.
cfg2 = {"configurable": {"thread_id": str(uuid7())}}
# Trigger one full execution turn through messages.
result = agent.invoke(
    {
        "messages": [
            {
                "role": "user",
                "content": "Read your memory: how should you format answers from now on?",
            }
        ]
    },
    config=cfg2,
)
# Read the last message as the turn output.
print(result["messages"][-1].content)
```

Full script: [`agents/s07_memory_session.py`](../../agents/s07_memory_session.py)

```bash
python agents/s07_memory_session.py
```

Expected: updates in one thread can influence a later thread under same namespace scope.

## How It Reconnects To The Main Loop

Memory affects model-visible context before decisions and can be updated during execution for future sessions.

## Common Mistakes

- Dumping entire conversations into memory.
- Ignoring scope design and causing memory leakage.
- Treating memory as immutable truth instead of managed knowledge.

## Official Reading

- [Memory](https://docs.langchain.com/oss/python/deepagents/memory)
- [Backends](https://docs.langchain.com/oss/python/deepagents/backends)

## Next

Continue to [s08-customization-prompt-tools.md](./s08-customization-prompt-tools.md).

## Engineering Add-on

```text
CaptureReusableFact
        |
        v
AssignScopeNamespace
        |
        v
RetrieveInFutureSessions
        |
        v
UpdateOrEvict
```

Add retention, scope, and audit fields early to avoid memory drift.
