#!/usr/bin/env python3
"""s03: Minimal create_deep_agent + one custom tool + invoke (no web search)."""

from __future__ import annotations

import sys
from pathlib import Path

_REPO_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(_REPO_ROOT))

from deepagents import create_deep_agent

from agents._util import default_model, require_model_env


def main() -> None:
    require_model_env()

    def get_weather(city: str) -> str:
        """Return a canned weather line for teaching (not a real API)."""
        return f"It's always sunny in {city}! (stub)"

    agent = create_deep_agent(
        model=default_model(),
        tools=[get_weather],
    )
    result = agent.invoke(
        {"messages": [{"role": "user", "content": "What is the weather in San Francisco?"}]}
    )
    last = result["messages"][-1]
    print(last.content)


if __name__ == "__main__":
    main()
