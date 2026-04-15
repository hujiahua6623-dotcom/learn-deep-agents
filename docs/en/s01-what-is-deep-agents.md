# s01: What Is Deep Agents (Concepts and Boundaries)

**Chapter ID**: `s01` | **Stage**: `A` | **Prerequisites**: none | **Mapped Example**: `agents/s02_env_check.py`

> Estimated effort: 20-30 minutes
> Done when: you can clearly explain what Deep Agents is, where it sits relative to LangChain/LangGraph, and why `s02/s03` must come next.

## Problem This Chapter Solves

This chapter fixes the most common early confusion: treating Deep Agents as either a basic chat wrapper or a magic automation system.

Deep Agents is an **agent harness** for long, multi-step tasks. It gives a model a stronger execution environment (planning, tools, context management, subagents, memory, approvals), not just better wording.

## Core Concepts

- **Agent harness**: a runtime layer around tool-calling loops with practical defaults.
- **Deep Agents vs LangChain**: Deep Agents builds on LangChain model/tool abstractions.
- **Deep Agents vs LangGraph**: Deep Agents uses LangGraph runtime semantics (durable execution, interrupts, checkpoints), while hiding much low-level graph plumbing.

```text
UserGoal
    |
    v
ModelDecision
    |
    +---> FinalAnswer -----------------> END
    |
    +---> ToolOrBuiltinCapability
            |
            v
        WritebackMessagesAndState
            |
            v
        GoalDone? --(No)---> back to ModelDecision
            |
            +--(Yes)---> FinalAnswer ----> END
```

## State and Configuration Surface

- Model choice: `create_deep_agent(model=...)`
- Action surface: `tools=[...]`
- Runtime policy surfaces (later chapters): `system_prompt`, `memory`, `backend`, `interrupt_on`, tracing env vars

## Minimal Practice

Teaching sketch (no local model key required). This matches the API shape you will run for real in `s03`; the runnable script is [`agents/s03_minimal_agent.py`](../../agents/s03_minimal_agent.py).

```python
# Concept: harness == callable agent returned by create_deep_agent(...)
# Real imports and tool definitions appear in s03.

agent = create_deep_agent(
    model="provider:model-with-tool-calling",
    tools=[...],
)
result = agent.invoke({"messages": [{"role": "user", "content": "..."}]})
final = result["messages"][-1].content
```

1. Read [Deep Agents overview](https://docs.langchain.com/deepagents).
2. Run local environment check:

```bash
python agents/s02_env_check.py
```

Expected: package/import check passes; missing key warnings are explicit.

## How It Reconnects To The Main Loop

This chapter does not add a new loop. It clarifies that Deep Agents strengthens the same model-tool-writeback loop with better execution controls.

## Common Mistakes

- Thinking Deep Agents is only for research bots.
- Expecting Deep Agents to remove the need for tool design.
- Skipping safety/governance design because defaults exist.
- Assuming one successful demo implies production readiness.

## Official Reading

- [Deep Agents overview](https://docs.langchain.com/deepagents)
- [Frameworks, runtimes, and harnesses](https://docs.langchain.com/oss/python/concepts/products)

## Next

Continue to [s02-environment-and-install.md](./s02-environment-and-install.md).

## Engineering Add-on

```text
BusinessGoal
    |
    v
UseDeepAgentsHarness?
    |
    v
NeedLongTaskRuntime?
    |
    v
s02 EnvironmentPrep
```

Use this chapter to lock architecture scope before coding.
