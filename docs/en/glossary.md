# Glossary

| Term | Meaning |
|---|---|
| agent harness | Production-oriented runtime layer around core tool-calling loops |
| tool calling | Model emits structured tool calls that are executed and written back |
| subagent | Delegated agent with isolated context |
| backend | Execution/storage layer for filesystem and sandbox behavior |
| thread_id | Runtime conversation lane identifier |
| checkpoint | Resume point required by interruption/recovery workflows |
| HITL | Human-in-the-loop approval gate for sensitive actions |

## Engineering Relationship Map

```text
AgentHarness
    |
    +---> ToolCalling -----> BackendOrSandbox
    |
    v
LangGraphRuntime
    |
    +---> Checkpoint
    |
    +---> HITL
    |
    +---> LangSmithTracing
```
