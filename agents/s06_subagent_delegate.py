#!/usr/bin/env python3
"""s06: Main agent with a subagent that owns a narrow tool + prompt."""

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

        research_subagent = {
            "name": "research-agent",
            "description": "Deep web research; call for external facts.",
            "system_prompt": "You are a focused researcher. Search once or twice, then return bullet facts.",
            "tools": [internet_search],
        }
        subagents = [research_subagent]
        user_msg = (
            "Delegate to research-agent: what is Deep Agents (LangChain) in 3 bullet facts?"
        )
    else:
        from langchain_core.tools import tool

        @tool
        def fact_stub(topic: str) -> str:
            """Return a short teaching stub (offline)."""
            return f"STUB[{topic}]: offline teaching fact; replace with real tools in production."

        research_subagent = {
            "name": "fact-agent",
            "description": "Use for short canned facts when offline.",
            "system_prompt": "Call fact_stub once with the user's topic and return its output verbatim.",
            "tools": [fact_stub],
        }
        subagents = [research_subagent]
        user_msg = "Delegate to fact-agent with topic=DeepAgentsHarness"

    agent = create_deep_agent(
        model=default_model(),
        tools=[],
        subagents=subagents,
        system_prompt=(
            "You coordinate work. Prefer delegating research-style questions to the subagent "
            "instead of answering from memory when a subagent is available."
        ),
    )
    result = agent.invoke({"messages": [{"role": "user", "content": user_msg}]})
    print(result["messages"][-1].content)


if __name__ == "__main__":
    main()
