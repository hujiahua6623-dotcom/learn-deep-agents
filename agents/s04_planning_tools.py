#!/usr/bin/env python3
"""s04: Research-style agent — plans, may use filesystem; optional Tavily search."""

from __future__ import annotations

import os
import sys
from pathlib import Path
from typing import Literal

_REPO_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(_REPO_ROOT))

from deepagents import create_deep_agent

from agents._util import default_model, require_model_env, require_tavily


def main() -> None:
    require_model_env()

    if os.environ.get("TAVILY_API_KEY"):
        require_tavily()
        from tavily import TavilyClient

        tavily_client = TavilyClient(api_key=os.environ["TAVILY_API_KEY"])

        def internet_search(
            query: str,
            max_results: int = 3,
            topic: Literal["general", "news", "finance"] = "general",
            include_raw_content: bool = False,
        ):
            """Run a web search (Tavily)."""
            return tavily_client.search(
                query,
                max_results=max_results,
                include_raw_content=include_raw_content,
                topic=topic,
            )

        research_instructions = """You are an expert researcher. Conduct research and write a short report.
Use internet_search when you need external facts. Prefer concise output."""

        agent = create_deep_agent(
            model=default_model(),
            tools=[internet_search],
            system_prompt=research_instructions,
        )
        query = "What is LangGraph in one paragraph of facts?"
    else:
        # No Tavily: still exercise built-in planning over a purely local task.
        agent = create_deep_agent(
            model=default_model(),
            tools=[],
            system_prompt=(
                "You are a planning tutor. For each user task, call write_todos first "
                "to list 3–5 concrete steps, then briefly explain the plan. "
                "Do not claim to browse the web."
            ),
        )
        query = "Plan how to organize a weekly study schedule for Deep Agents (no web)."

    result = agent.invoke({"messages": [{"role": "user", "content": query}]})
    print(result["messages"][-1].content)


if __name__ == "__main__":
    main()
