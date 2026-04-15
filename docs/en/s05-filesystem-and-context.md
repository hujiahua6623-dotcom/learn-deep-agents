# s05: Filesystem Tools and Context Offloading

**Chapter ID**: `s05` | **Stage**: `B` | **Prerequisites**: `s04` | **Mapped Example**: `agents/s05_filesystem_offload.py`

> Estimated effort: 25-40 minutes
> Done when: you can explain why large intermediate outputs should be moved to files instead of staying in hot message context.

## Problem This Chapter Solves

Long tasks fail when every intermediate artifact remains in active messages. Offloading keeps the loop focused and stable.

## Core Concepts

- Offload means relocate, not delete.
- Filesystem tools create a working memory surface for large artifacts.
- Planning (`s04`) and filesystem usage (`s05`) are complementary.

## State and Configuration Surface

- Built-in file tools (`read_file`, `write_file`, `edit_file` semantics)
- Backend defaults (deeper backend selection in `s09`)
- Message density management strategy

## Minimal Practice

Teaching excerpt aligned with [`agents/s05_filesystem_offload.py`](../../agents/s05_filesystem_offload.py) (`sys.path` / boilerplate omitted).

```python
from deepagents import create_deep_agent
from agents._util import default_model, require_model_env

require_model_env()

# Assemble the agent: model + tools/subagents + policy.
agent = create_deep_agent(
    model=default_model(),
    tools=[],
    system_prompt=(
        "You have built-in filesystem tools. When the user gives a long list, "
        "write it to /scratch/long_input.txt using write_file, then read_file "
        "and reply with a one-line summary only."
    ),
)
long_list = "\n".join(f"item-{i}: placeholder text" for i in range(40))
# Trigger one full execution turn through messages.
result = agent.invoke(
    {
        "messages": [
            {
                "role": "user",
                "content": f"Here is a long list to archive:\n{long_list}",
            }
        ]
    }
)
# Read the last message as the turn output.
print(result["messages"][-1].content)
```

Full script: [`agents/s05_filesystem_offload.py`](../../agents/s05_filesystem_offload.py)

```bash
python agents/s05_filesystem_offload.py
```

Expected: long list is moved to a file path and output remains concise.

## How It Reconnects To The Main Loop

The loop shape is unchanged; what changes is information residency: path+summary in hot context, detailed payload in files.

## Common Mistakes

- Assuming file tools imply production persistence policy by default.
- Writing everything to files but leaving no summary breadcrumbs.
- Treating file layer as a structured database replacement.

## Official Reading

- [Deep Agents overview](https://docs.langchain.com/deepagents)
- [Context management blog](https://blog.langchain.com/context-management-for-deepagents/)
- [Backends](https://docs.langchain.com/oss/python/deepagents/backends)

## Next

Continue to [s06-subagents.md](./s06-subagents.md).

## Engineering Add-on

```text
LargeIntermediateOutput
        |
        v
WriteToFileWorkspace
        |
        v
KeepSummaryInMessages
        |
        v
ContinueNextTurn
```

Define when to offload, what to summarize, and how to reference artifacts.
