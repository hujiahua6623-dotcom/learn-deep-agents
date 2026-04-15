#!/usr/bin/env python3
"""s11: One invoke with LangSmith tracing env vars (no-op if keys missing)."""

from __future__ import annotations

import os
import sys
from pathlib import Path

_REPO_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(_REPO_ROOT))

from deepagents import create_deep_agent

from agents._util import default_model, load_dotenv, require_model_env


def main() -> None:
    load_dotenv()
    require_model_env()

    if os.environ.get("LANGSMITH_API_KEY"):
        os.environ.setdefault("LANGSMITH_TRACING", "true")
        print("LANGSMITH_TRACING enabled for this process.")
    else:
        print("LANGSMITH_API_KEY not set — run will proceed without cloud tracing.")

    def ping() -> str:
        """Cheap tool for a trace span."""
        return "pong"

    agent = create_deep_agent(model=default_model(), tools=[ping])
    result = agent.invoke(
        {"messages": [{"role": "user", "content": "Call the ping tool once and report."}]}
    )
    print(result["messages"][-1].content)


if __name__ == "__main__":
    main()
