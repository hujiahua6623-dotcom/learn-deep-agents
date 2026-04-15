# s12: CLI and Framework Selection

**Chapter ID**: `s12` | **Stage**: `D` | **Prerequisites**: `s01-s11` | **Mapped Example**: none (CLI-focused chapter)

> Estimated effort: 20-35 minutes
> Done when: you can run practical CLI workflows and produce a grounded Deep Agents vs alternatives decision summary.

## Problem This Chapter Solves

This chapter operationalizes everything learned so far:

- daily terminal usage patterns,
- framework/tooling selection decisions.

## Core Concepts

- CLI and SDK share core runtime philosophy.
- Selection quality depends on task shape, team capability, governance requirements.
- Feature matrices are inputs, not final decisions.

## State and Configuration Surface

- CLI install/config (official docs)
- same provider env vars as SDK usage
- governance and observability expectations remain applicable

## Minimal Practice

No `agents/` script for this chapter. Exact install/invocation flags live in the official CLI page. Typical shell shape (replace `<cli>` with the documented binary):

```bash
# 1) Preflight Python env + keys (ties back to s02/s03)
python agents/s02_env_check.py

# 2) Install CLI entrypoint (see official docs)
# pip install ...

# 3) Help (example)
<cli> --help

# 4) One-shot task (example; real flags per official docs)
# <cli> run "Summarize docs/en/s00-architecture-overview.md in 5 bullets"
```

1. Follow official CLI setup.
2. Run one low-risk real task in your repo.
3. Write 3 explicit selection conclusions for your team.

## How It Reconnects To The Main Loop

CLI is another interaction surface over the same core harness loop and runtime controls.

## Common Mistakes

- Treating one successful CLI run as production readiness.
- Selecting frameworks by hype/feature table alone.
- Ignoring post-adoption maintenance burden.

## Official Reading

- [Deep Agents CLI](https://docs.langchain.com/oss/python/deepagents/cli)
- [Comparison](https://docs.langchain.com/oss/python/deepagents/comparison)
- [Frameworks, runtimes, and harnesses](https://docs.langchain.com/oss/python/concepts/products)

## Next

End of Stage D mainline.

## Engineering Add-on

```text
PilotViaCLIAndSDK
        |
        v
CapabilityBoundaryReview
        |
        v
OpsAndObservabilityCost
        |
        v
TeamSkillFit
        |
        v
AdoptionDecision
```

Selection is complete only when capability, safety, and maintenance costs are jointly evaluated.
