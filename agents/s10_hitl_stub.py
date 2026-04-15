#!/usr/bin/env python3
"""s10: Human-in-the-loop interrupt on a custom tool + optional auto-approve."""

from __future__ import annotations

import os
import sys
from pathlib import Path

_REPO_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(_REPO_ROOT))

from deepagents import create_deep_agent
from langchain_core.tools import tool
from langgraph.checkpoint.memory import MemorySaver
from langgraph.types import Command

from agents._util import default_model, load_dotenv, require_model_env


@tool
def risky_action(payload: str) -> str:
    """Pretend sensitive side effect (teaching only)."""
    return f"executed:{payload}"


def main() -> None:
    load_dotenv()
    require_model_env()

    checkpointer = MemorySaver()
    agent = create_deep_agent(
        model=default_model(),
        tools=[risky_action],
        interrupt_on={"risky_action": True},
        checkpointer=checkpointer,
    )
    thread_id = "learn-deep-agents-hitl-demo"
    cfg = {"configurable": {"thread_id": thread_id}}

    first = agent.invoke(
        {
            "messages": [
                {
                    "role": "user",
                    "content": "Call risky_action exactly once with payload=demo",
                }
            ]
        },
        config=cfg,
    )

    if first.get("__interrupt__"):
        print("Interrupted before risky_action — approve in UI or set AUTO_APPROVE_HITL=1")
        if os.environ.get("AUTO_APPROVE_HITL", "").lower() in ("1", "true", "yes"):
            second = agent.invoke(
                Command(resume={"decisions": [{"type": "approve"}]}),
                config=cfg,
            )
            print(second["messages"][-1].content)
        else:
            print(
                "To finish non-interactively: export AUTO_APPROVE_HITL=1 and re-run, "
                "or resume with Command(resume=...) per LangGraph HITL docs."
            )
    else:
        print(first["messages"][-1].content)


if __name__ == "__main__":
    main()
