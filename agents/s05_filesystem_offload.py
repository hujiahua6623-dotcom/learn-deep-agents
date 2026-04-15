#!/usr/bin/env python3
"""s05: Prompt the agent to use virtual file tools for a bulky scratch artifact."""

from __future__ import annotations

import sys
from pathlib import Path

_REPO_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(_REPO_ROOT))

from deepagents import create_deep_agent

from agents._util import default_model, require_model_env


def main() -> None:
    require_model_env()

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
    print(result["messages"][-1].content)


if __name__ == "__main__":
    main()
