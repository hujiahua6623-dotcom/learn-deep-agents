# s11: Observability with LangSmith

**Chapter ID**: `s11` | **Stage**: `C` | **Prerequisites**: `s03` (best with `s08-s10`) | **Mapped Example**: `agents/s11_trace_invoke.py`

> Estimated effort: 30-45 minutes
> Done when: you can diagnose model/tool/interruption behavior using traces instead of guessing from final output.

## Problem This Chapter Solves

Complex agent failures are usually invisible from final response text alone.

## Core Concepts

- Tracing provides an inspectable behavior chain.
- Observability accelerates iteration even when loop logic is unchanged.
- Debugging quality depends on comparing controlled run variants.

## State and Configuration Surface

- `LANGSMITH_API_KEY`
- `LANGSMITH_TRACING`
- per-run trace visibility for tool calls and decision branches

## Minimal Practice

Teaching excerpt aligned with [`agents/s11_trace_invoke.py`](../../agents/s11_trace_invoke.py) (`sys.path` omitted).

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

# Assemble the agent: model + tools/subagents + policy.
agent = create_deep_agent(model=default_model(), tools=[ping])
# Trigger one full execution turn through messages.
result = agent.invoke(
    {"messages": [{"role": "user", "content": "Call the ping tool once and report."}]}
)
# Read the last message as the turn output.
print(result["messages"][-1].content)
```

Full script: [`agents/s11_trace_invoke.py`](../../agents/s11_trace_invoke.py)

```bash
python agents/s11_trace_invoke.py
```

Run once without key, once with key, then inspect trace details in LangSmith UI.

## How It Reconnects To The Main Loop

Observability adds explainability around existing loop stages (decision/tool/writeback/recovery), not new execution mechanics.

## Common Mistakes

- Evaluating only final answer quality.
- Logging sensitive data without redaction discipline.
- Changing multiple variables per debug attempt.

## Official Reading

- [LangSmith platform](https://www.langchain.com/langsmith-platform)
- [Deep Agents overview](https://docs.langchain.com/deepagents)

## Next

Continue to [s12-cli-and-comparison.md](./s12-cli-and-comparison.md).

## Engineering Add-on

```text
RunTask
    |
    v
CollectTrace
    |
    v
FindFailureNode
    |
    v
ApplySingleVariableFix
    |
    v
RerunAndCompare
```

Use repeatable trace-first debugging to reduce noisy trial-and-error.
