# s09: Backends and Sandbox Boundaries

**Chapter ID**: `s09` | **Stage**: `C` | **Prerequisites**: `s08` | **Mapped Example**: `agents/s09_backend_local_only.py`

> Estimated effort: 30-45 minutes
> Done when: you can explain where tool execution runs and choose backend boundaries appropriate for risk level.

## Problem This Chapter Solves

Execution environment determines safety and reproducibility. Local convenience is not production safety.

## Core Concepts

- Backend is execution/storage reality, not syntax decoration.
- Development baseline and production baseline differ.
- Least-privilege backend and path surfaces reduce blast radius.

## State and Configuration Surface

- `backend=...`
- `FilesystemBackend(root_dir=..., virtual_mode=True)` baseline
- credentials handling outside unsafe execution surfaces

## Minimal Practice

Teaching excerpt aligned with [`agents/s09_backend_local_only.py`](../../agents/s09_backend_local_only.py) (`sys.path` omitted).

```python
import tempfile
from pathlib import Path

from deepagents import create_deep_agent
from deepagents.backends import FilesystemBackend
from agents._util import default_model, require_model_env

require_model_env()

root = Path(tempfile.mkdtemp(prefix="deepagents-fs-"))
backend = FilesystemBackend(root_dir=str(root), virtual_mode=True)

# Assemble the agent: model + tools/subagents + policy.
agent = create_deep_agent(
    model=default_model(),
    tools=[],
    backend=backend,
    system_prompt=(
        f"You may use file tools under the virtual root mapped to {root}. "
        "Create /notes/hello.txt with one line 'hello from s09' using write_file, "
        "then read it back and print the line."
    ),
)
# Trigger one full execution turn through messages.
result = agent.invoke(
    {"messages": [{"role": "user", "content": "Set up the hello file as instructed."}]}
)
# Read the last message as the turn output.
print(result["messages"][-1].content)
print("(temp dir — safe to delete after review)", root)
```

Full script: [`agents/s09_backend_local_only.py`](../../agents/s09_backend_local_only.py)

```bash
python agents/s09_backend_local_only.py
```

Validate operations remain inside generated temp root.

## How It Reconnects To The Main Loop

Loop structure remains unchanged; execution failure modes and safety profile change at tool execution stage.

## Common Mistakes

- Using high-privilege local execution as production default.
- Exposing broad host filesystem paths unnecessarily.
- Combining unsafe backend with no governance gates.

## Official Reading

- [Backends](https://docs.langchain.com/oss/python/deepagents/backends)
- [Sandboxes](https://docs.langchain.com/oss/python/deepagents/sandboxes)

## Next

Continue to [s10-permissions-and-hitl.md](./s10-permissions-and-hitl.md).

## Engineering Add-on

```text
ToolAction
    |
    v
RiskClassification
    |
    v
BackendSandboxSelection
    |
    v
ExecuteWithIsolation
    |
    v
AuditAndErrorCapture
```

Map backend classes to risk levels before enabling production workflows.
