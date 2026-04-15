# s08: Customization (Prompt and Tools)

**Chapter ID**: `s08` | **Stage**: `C` | **Prerequisites**: `s03-s07` | **Mapped Example**: `agents/s08_custom_prompt_tools.py`

> Estimated effort: 30-45 minutes
> Done when: you can customize behavior intentionally without destabilizing planning, context handling, and safety assumptions.

## Problem This Chapter Solves

Default behavior gets you started. Product work requires domain-specific behavior and tools.

## Core Concepts

- Keep default prompt lessons in mind when customizing.
- Prompt controls strategy; tools control actionable capability.
- Start with minimal toolsets and explicit usage constraints.

## State and Configuration Surface

- `system_prompt`
- `tools=[...]`
- interaction with backend/permissions surfaces introduced in `s09/s10`

## Minimal Practice

Teaching excerpt aligned with [`agents/s08_custom_prompt_tools.py`](../../agents/s08_custom_prompt_tools.py).

```python
from deepagents import create_deep_agent
from langchain_core.tools import tool
from agents._util import default_model, require_model_env

require_model_env()
# Validate model env vars first so failures are not misdiagnosed as logic bugs.

@tool
def word_count(text: str) -> int:
    """Return the number of whitespace-separated tokens."""
    return len(text.split())

# Assemble the agent: model + tools/subagents + policy.
agent = create_deep_agent(
    model=default_model(),
    tools=[word_count],
    system_prompt=(
        "You are a concise writing assistant. When the user pastes text, "
        "call word_count and report the count in one sentence."
    ),
)
sample = "deep agents handle planning context and delegation"
# Trigger one full execution turn through messages.
result = agent.invoke(
    {"messages": [{"role": "user", "content": f"Count words in: {sample}"}]}
)
# Read the last message as the turn output.
print(result["messages"][-1].content)
```

Full script: [`agents/s08_custom_prompt_tools.py`](../../agents/s08_custom_prompt_tools.py)

```bash
python agents/s08_custom_prompt_tools.py
```

Then weaken tool-invocation wording in prompt and compare behavior stability.

## How It Reconnects To The Main Loop

Customization changes priors and action space while preserving loop topology.

## Common Mistakes

- Disabling useful defaults without replacement strategy.
- Returning oversized unstructured tool outputs.
- Adding too many tools before validating call discipline.

## Official Reading

- [Customization](https://docs.langchain.com/oss/python/deepagents/customization)
- [Deep Agents overview](https://docs.langchain.com/deepagents)

## Next

Continue to [s09-backends-and-sandbox.md](./s09-backends-and-sandbox.md).

## Engineering Add-on

```text
PromptPolicy
    |
    v
ToolSurfaceDesign
    |
    v
ExecutionOutcome
    |
    v
PolicyAndToolTuning
```

Keep prompt policy, tool contracts, and safety constraints aligned.
