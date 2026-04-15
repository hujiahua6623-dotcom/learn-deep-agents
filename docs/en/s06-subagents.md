# s06: Subagents

**Chapter ID**: `s06` | **Stage**: `B` | **Prerequisites**: `s05` | **Mapped Example**: `agents/s06_subagent_delegate.py`

> Estimated effort: 25-40 minutes
> Done when: you can justify when delegation should use a subagent instead of staying in one shared context.

## Problem This Chapter Solves

When one context carries everything, deep subtasks pollute parent execution quality. Subagents provide scoped delegation boundaries.

## Core Concepts

- Subagents are context boundaries first.
- Subagent config should be purpose-specific (prompt + toolset + optional model override).
- Delegation is not always beneficial; use it when isolation value is real.

## State and Configuration Surface

- `subagents=[{name, description, system_prompt, tools, ...}]`
- Parent routing intent in parent prompt
- Tool surface narrowing for safety and clarity

## Minimal Practice

Teaching excerpt (offline branch) aligned with [`agents/s06_subagent_delegate.py`](../../agents/s06_subagent_delegate.py). Tavily research branch lives in the full script.

```python
from deepagents import create_deep_agent
from langchain_core.tools import tool
from agents._util import default_model, require_model_env

require_model_env()
# Validate model env vars first so failures are not misdiagnosed as logic bugs.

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

# Assemble the agent: model + tools/subagents + policy.
agent = create_deep_agent(
    model=default_model(),
    tools=[],
    subagents=[research_subagent],
    system_prompt=(
        "You coordinate work. Prefer delegating research-style questions to the subagent "
        "instead of answering from memory when a subagent is available."
    ),
)
# Trigger one full execution turn through messages.
result = agent.invoke(
    {"messages": [{"role": "user", "content": "Delegate to fact-agent with topic=DeepAgentsHarness"}]}
)
# Read the last message as the turn output.
print(result["messages"][-1].content)
```

Full script: [`agents/s06_subagent_delegate.py`](../../agents/s06_subagent_delegate.py)

```bash
python agents/s06_subagent_delegate.py
```

Observe whether parent delegates and whether final output is cleaner than all-in-one handling.

## How It Reconnects To The Main Loop

Parent loop decides delegation; child loop executes scoped work; child result is written back for parent continuation.

## Common Mistakes

- Treating subagents as parallel speed toggles.
- Over-splitting tiny tasks with no isolation gain.
- Sharing unrestricted toolsets between parent and child.

## Official Reading

- [Subagents](https://docs.langchain.com/oss/python/deepagents/subagents)
- [Customization](https://docs.langchain.com/oss/python/deepagents/customization)

## Next

Continue to [s07-long-term-memory.md](./s07-long-term-memory.md).

## Engineering Add-on

```text
ParentTask
    |
    v
DelegationDecision
    |
    v
SubagentIsolatedRun
    |
    v
CompactResultReturn
    |
    v
ParentContinues
```

Treat subagents as context-boundary design, not just parallelization knobs.
