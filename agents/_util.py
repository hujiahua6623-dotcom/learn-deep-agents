"""Shared helpers for learn-deep-agents example scripts."""

from __future__ import annotations

import os
import sys
from pathlib import Path


def load_dotenv() -> None:
    try:
        from dotenv import load_dotenv as _ld

        root = Path(__file__).resolve().parents[1]
        _ld(root / ".env")
    except ImportError:
        pass


def default_model() -> str:
    # Priority:
    # 1) explicit DEEPAGENTS_MODEL (provider:model)
    # 2) plain MODEL_ID mapped to anthropic:MODEL_ID (works for Anthropic-compatible endpoints)
    # 3) repo default
    explicit = os.environ.get("DEEPAGENTS_MODEL")
    if explicit:
        return explicit

    model_id = os.environ.get("MODEL_ID")
    if model_id:
        if ":" in model_id:
            return model_id
        return f"anthropic:{model_id}"

    return "anthropic:claude-sonnet-4-6"


def require_model_env() -> None:
    load_dotenv()
    if os.environ.get("ANTHROPIC_API_KEY") or os.environ.get("OPENAI_API_KEY"):
        return
    print(
        "Missing API key: set ANTHROPIC_API_KEY or OPENAI_API_KEY in the environment "
        "or in a .env file (see .env.example).",
        file=sys.stderr,
    )
    sys.exit(1)


def require_tavily() -> None:
    load_dotenv()
    if os.environ.get("TAVILY_API_KEY"):
        return
    print(
        "This script needs TAVILY_API_KEY (see .env.example).",
        file=sys.stderr,
    )
    sys.exit(1)
