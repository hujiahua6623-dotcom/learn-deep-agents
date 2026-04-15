# s04: Built-in Planning and Tool Coordination

**Chapter ID**: `s04` | **Stage**: `B` | **Prerequisites**: `s03` | **Mapped Example**: `agents/s04_planning_tools.py`

> Estimated effort: 25-40 minutes
> Done when: you can explain how planning drives tool execution order in multi-step tasks.

## Problem This Chapter Solves

Without explicit planning, long tasks drift. This chapter introduces planning as a loop-integrated capability (not just text style).

## Core Concepts

- Planning is operational (e.g., `write_todos` behavior), not decorative prose.
- Business tools and built-in planning capabilities must cooperate.
- Good planning reduces task drift and supports recoverable execution.

## State and Configuration Surface

- Built-in planning capability in harness defaults
- Optional custom tools (`internet_search`) for externally grounded steps
- Prompt strategy to preserve stepwise execution behavior

## Minimal Practice

Teaching excerpt aligned with [`agents/s04_planning_tools.py`](../../agents/s04_planning_tools.py): Tavily branch vs offline `write_todos` tutor branch (Tavily wiring omitted).

```python
import os

from deepagents import create_deep_agent
from agents._util import default_model, require_model_env

require_model_env()

if os.environ.get("TAVILY_API_KEY"):
    # Assemble the agent: model + tools/subagents + policy.
agent = create_deep_agent(
        model=default_model(),
        tools=[internet_search],  # defined in full script
        system_prompt="You are an expert researcher...",
    )
    query = "What is LangGraph in one paragraph of facts?"
else:
    # Assemble the agent: model + tools/subagents + policy.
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

# Trigger one full execution turn through messages.
result = agent.invoke({"messages": [{"role": "user", "content": query}]})
# Read the last message as the turn output.
print(result["messages"][-1].content)
```

Full script: [`agents/s04_planning_tools.py`](../../agents/s04_planning_tools.py)

```bash
python agents/s04_planning_tools.py
```

- Without Tavily key: observe local planning flow.
- With Tavily key: observe `plan -> search -> synthesize` rhythm.

## How It Reconnects To The Main Loop

Planning calls are still tool-path events: model decides plan updates, writes them back, then chooses next execution actions.

## Common Mistakes

- Treating todo output as UI-only and ignoring control-plane role.
- Overwriting prompt constraints and then expecting robust decomposition.
- Judging planning quality only by final answer text.

## Official Reading

- [Quickstart](https://docs.langchain.com/oss/python/deepagents/quickstart)
- [Deep Agents overview](https://docs.langchain.com/deepagents)

## Next

Continue to [s05-filesystem-and-context.md](./s05-filesystem-and-context.md).

## Engineering Add-on

```text
TaskGoal
    |
    v
TodoPlanning
    |
    v
ToolAction
    |
    v
WritebackResult
    |
    v
ReplanIfNeeded (optional loop back to TodoPlanning)
```

Evaluate planning quality via intermediate trace, not final answer only.
