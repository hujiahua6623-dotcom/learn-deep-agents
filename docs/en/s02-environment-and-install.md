# s02: Environment and Installation

**Chapter ID**: `s02` | **Stage**: `A` | **Prerequisites**: `s01` | **Mapped Example**: `agents/s02_env_check.py`

> Estimated effort: 20-30 minutes
> Done when: your environment is reproducible and you can verify model-key readiness before running agent code.

## Problem This Chapter Solves

You cannot learn runtime behavior if setup is unstable. This chapter establishes a reproducible local baseline.

## Core Concepts

- Tool-calling model support is a hard prerequisite.
- Provider string format (`provider:model`) is the first debugging anchor.
- Separate minimum dependencies from optional ones.

## State and Configuration Surface

- Python: 3.10+ recommended
- Dependencies: `pip install -r requirements.txt`
- Required keys: at least one of `ANTHROPIC_API_KEY` / `OPENAI_API_KEY`
- Optional key: `TAVILY_API_KEY` for web-search demos (`s04`, `s06`)

## Minimal Practice

Teaching excerpt aligned with [`agents/s02_env_check.py`](../../agents/s02_env_check.py) (shebang and `sys.path` omitted).

```python
import importlib.util
import sys

print("Python:", sys.version.split()[0])
if importlib.util.find_spec("deepagents") is None:
    print("FAIL: install deepagents (pip install -r requirements.txt)", file=sys.stderr)
    sys.exit(1)
print("OK: deepagents importable")

from agents._util import load_dotenv

load_dotenv()
import os

if os.environ.get("ANTHROPIC_API_KEY") or os.environ.get("OPENAI_API_KEY"):
    print("OK: model API key detected")
else:
    print("WARN: set ANTHROPIC_API_KEY or OPENAI_API_KEY before s03")

if os.environ.get("TAVILY_API_KEY"):
    print("OK: TAVILY_API_KEY set (optional for s04/s06)")
```

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python agents/s02_env_check.py
```

Expected: deepagents import works; key status is reported clearly.

## How It Reconnects To The Main Loop

Environment setup does not change loop logic, but enables you to actually run and inspect it in `s03`.

## Common Mistakes

- Installing `langchain` but not `deepagents`.
- Running scripts outside repo root so `.env` loading differs.
- Expecting Tavily-based scripts to work without `TAVILY_API_KEY`.

## Official Reading

- [Quickstart](https://docs.langchain.com/oss/python/deepagents/quickstart)
- [Models](https://docs.langchain.com/oss/python/deepagents/models)

## Next

Continue to [s03-create-deep-agent-minimal.md](./s03-create-deep-agent-minimal.md).

## Engineering Add-on

```text
DependencyInstall
        |
        v
APIKeyAndEnvCheck
        |
        v
ProviderModelValidation
        |
        v
s03 MinimalSmokeRun
```

Turn this flow into a preflight checklist for local/CI consistency.
