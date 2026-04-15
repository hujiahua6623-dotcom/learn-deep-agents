# s03: Minimal Deep Agent (`create_deep_agent` + `invoke`)

**Chapter ID**: `s03` | **Stage**: `A` | **Prerequisites**: `s02` | **Mapped Example**: `agents/s03_minimal_agent.py`

> Estimated effort: 20-30 minutes
> Done when: you can run a minimal agent end-to-end and explain the input/output message shape.

## Problem This Chapter Solves

This chapter gives you the first runnable baseline: one model, one tool, one invoke call.

## Core Concepts

- `create_deep_agent(...)` is the assembly point.
- `invoke({...})` is the execution entrypoint.
- Tools define actionable capabilities beyond plain text generation.

## State and Configuration Surface

- `model`: provider string or model instance
- `tools`: callable tools list
- input shape: `{"messages": [{"role": "user", "content": ...}]}`
- output observation: `result["messages"][-1]`

## Minimal Practice

Teaching excerpt aligned with [`agents/s03_minimal_agent.py`](../../agents/s03_minimal_agent.py). Requires model keys from `s02`. `default_model` / `require_model_env` live in `agents/_util.py`.

```python
from deepagents import create_deep_agent
from agents._util import default_model, require_model_env

require_model_env()
# Validate model env vars first so failures are not misdiagnosed as logic bugs.

def get_weather(city: str) -> str:
    """Return a canned weather line for teaching (not a real API)."""
    return f"It's always sunny in {city}! (stub)"

# Assemble the agent: model + tools/subagents + policy.
agent = create_deep_agent(
    model=default_model(),
    tools=[get_weather],
)
# Trigger one full execution turn through messages.
result = agent.invoke(
    {"messages": [{"role": "user", "content": "What is the weather in San Francisco?"}]}
)
# Read the last message as the turn output.
print(result["messages"][-1].content)
```

Full runnable script (includes `sys.path` setup): [`agents/s03_minimal_agent.py`](../../agents/s03_minimal_agent.py)

```bash
python agents/s03_minimal_agent.py
```

Expected: final assistant response references behavior from the stub tool path.

## How It Reconnects To The Main Loop

`user message -> model decides tool use -> tool executes -> result writes back -> model continues -> final answer`.

## Common Mistakes

- Using old-style agent input shapes instead of `messages` payload.
- Assuming `create_agent` and `create_deep_agent` are interchangeable.
- Overloading this chapter with advanced memory/backend settings too early.

## Official Reading

- [Quickstart](https://docs.langchain.com/oss/python/deepagents/quickstart)
- [Customization](https://docs.langchain.com/oss/python/deepagents/customization)

## Next

Continue to [s04-builtin-tools-and-planning.md](./s04-builtin-tools-and-planning.md).

## Engineering Add-on

```text
InputMessages
    |
    v
ModelReasoning
    |
    v
ToolExecution
    |
    v
MessageWriteback
    |
    v
FinalResponse
```

Keep this as the regression baseline before introducing advanced mechanisms.
