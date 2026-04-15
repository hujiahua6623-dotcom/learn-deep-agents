#!/usr/bin/env python3
"""s02: Verify Python version, imports, and API keys (no LLM call)."""

from __future__ import annotations

import importlib.util
import sys
from pathlib import Path

_REPO_ROOT = Path(__file__).resolve().parents[1]
if str(_REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(_REPO_ROOT))


def main() -> None:
    print("Python:", sys.version.split()[0])
    if sys.version_info < (3, 10):
        print("WARN: Deep Agents docs recommend Python 3.10+", file=sys.stderr)

    if importlib.util.find_spec("deepagents") is None:
        print("FAIL: package 'deepagents' not installed. Run: pip install -r requirements.txt", file=sys.stderr)
        sys.exit(1)
    print("OK: deepagents importable")

    from agents._util import load_dotenv

    load_dotenv()
    import os

    if os.environ.get("ANTHROPIC_API_KEY"):
        print("OK: ANTHROPIC_API_KEY is set")
    elif os.environ.get("OPENAI_API_KEY"):
        print("OK: OPENAI_API_KEY is set")
    else:
        print("WARN: neither ANTHROPIC_API_KEY nor OPENAI_API_KEY is set")

    if os.environ.get("TAVILY_API_KEY"):
        print("OK: TAVILY_API_KEY is set (optional for s04/s06)")
    else:
        print("INFO: TAVILY_API_KEY not set — skip Tavily-based demos")

    print("Environment check finished.")


if __name__ == "__main__":
    main()
