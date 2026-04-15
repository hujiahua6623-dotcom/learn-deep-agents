#!/usr/bin/env python3
"""s08: Custom system prompt plus a small domain tool."""

from __future__ import annotations

import sys
from pathlib import Path

_REPO_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(_REPO_ROOT))

from deepagents import create_deep_agent
from langchain_core.tools import tool

from agents._util import default_model, require_model_env


def main() -> None:
    require_model_env()

    @tool
    def word_count(text: str) -> int:
        """Return the number of whitespace-separated tokens."""
        return len(text.split())

    agent = create_deep_agent(
        model=default_model(),
        tools=[word_count],
        system_prompt=(
            "You are a concise writing assistant. When the user pastes text, "
            "call word_count and report the count in one sentence."
        ),
    )
    sample = "deep agents handle planning context and delegation"
    result = agent.invoke(
        {"messages": [{"role": "user", "content": f"Count words in: {sample}"}]}
    )
    print(result["messages"][-1].content)


if __name__ == "__main__":
    main()
