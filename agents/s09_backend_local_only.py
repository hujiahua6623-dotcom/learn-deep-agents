#!/usr/bin/env python3
"""s09: Explicit FilesystemBackend on a temp directory (virtual_mode, no shell)."""

from __future__ import annotations

import sys
import tempfile
from pathlib import Path

_REPO_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(_REPO_ROOT))

from deepagents import create_deep_agent
from deepagents.backends import FilesystemBackend

from agents._util import default_model, require_model_env


def main() -> None:
    require_model_env()

    root = Path(tempfile.mkdtemp(prefix="deepagents-fs-"))
    backend = FilesystemBackend(root_dir=str(root), virtual_mode=True)

    agent = create_deep_agent(
        model=default_model(),
        tools=[],
        backend=backend,
        system_prompt=(
            f"You may use file tools under the virtual root mapped to {root}. "
            "Create /notes/hello.txt with one line 'hello from s09' using write_file, "
            "then read it back and print the line."
        ),
    )
    result = agent.invoke(
        {"messages": [{"role": "user", "content": "Set up the hello file as instructed."}]}
    )
    print(result["messages"][-1].content)
    print("(temp dir — safe to delete after review)", root)


if __name__ == "__main__":
    main()
