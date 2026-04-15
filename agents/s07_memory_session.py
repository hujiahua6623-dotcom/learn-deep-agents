#!/usr/bin/env python3
"""s07: Cross-thread memory via StoreBackend + seeded InMemoryStore (official pattern)."""

from __future__ import annotations

import sys
from pathlib import Path

_REPO_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(_REPO_ROOT))

from deepagents import create_deep_agent
from deepagents.backends import CompositeBackend, StateBackend, StoreBackend
from deepagents.backends.utils import create_file_data
from langchain_core.utils.uuid import uuid7
from langgraph.store.memory import InMemoryStore

from agents._util import default_model, require_model_env


def main() -> None:
    require_model_env()

    namespace = ("learn-deep-agents-demo",)
    store = InMemoryStore()
    store.put(
        namespace,
        "/memories/preferences.md",
        create_file_data(
            "## Response style\n"
            "- Default: keep answers under 60 words.\n"
            "- Use short bullet lists.\n"
        ),
    )

    agent = create_deep_agent(
        model=default_model(),
        memory=["/memories/preferences.md"],
        backend=lambda rt: CompositeBackend(
            default=StateBackend(rt),
            routes={
                "/memories/": StoreBackend(
                    rt,
                    namespace=lambda _rt: namespace,
                ),
            },
        ),
        store=store,
    )

    cfg1 = {"configurable": {"thread_id": str(uuid7())}}
    agent.invoke(
        {
            "messages": [
                {
                    "role": "user",
                    "content": (
                        "Update /memories/preferences.md: say we prefer detailed explanations "
                        "with code blocks. Use the built-in file edit tools."
                    ),
                }
            ]
        },
        config=cfg1,
    )

    cfg2 = {"configurable": {"thread_id": str(uuid7())}}
    result = agent.invoke(
        {
            "messages": [
                {
                    "role": "user",
                    "content": "Read your memory: how should you format answers from now on?",
                }
            ]
        },
        config=cfg2,
    )
    print(result["messages"][-1].content)


if __name__ == "__main__":
    main()
