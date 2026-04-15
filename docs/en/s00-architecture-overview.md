# s00: Architecture Overview

This chapter is the top-level map for the English track.

Before reading any mechanism in detail, align on three things:

1. what Deep Agents is trying to optimize for,
2. how the chapter sequence follows mechanism dependencies,
3. what you should be able to build by the end.

Deep Agents is best understood as an **agent harness** for long, non-trivial tasks:
planning, context management, subagents, memory, governance, and observability are not side features; they are part of the execution environment.

## Four Learning Stages

- **Stage A (s01-s03)**: foundations (concepts, setup, minimal runnable loop)
- **Stage B (s04-s07)**: core mechanisms (planning, context offload, subagents, memory)
- **Stage C (s08-s11)**: engineering hardening (customization, backend boundaries, permissions/HITL, observability)
- **Stage D (s12)**: operational use and framework selection

```text
StageA Foundations
        |
        v
StageB CoreMechanisms
        |
        v
StageC EngineeringHardening
        |
        v
StageD OperationsAndSelection
```

## What This Repo Reconstructs

This repository does **not** try to mirror every implementation detail from upstream projects.
It intentionally focuses on high-value backbone elements:

- loop behavior and state flow
- capability boundaries
- practical failure modes and recovery patterns
- safe defaults for real execution

## Mainline Promise

By the end of this curriculum, learners should be able to explain:

1. what Deep Agents adds on top of basic tool-calling loops,
2. where each capability plugs into the runtime loop,
3. how to choose safe defaults before production.

## How To Use This Map

- If you are new: go to [s00d-chapter-order-rationale.md](./s00d-chapter-order-rationale.md), then start `s01`.
- If you are stuck mid-way: revisit `glossary` and `entity-map`, then return to the current chapter.
- If you are implementing in code right away: pair each chapter with its mapped script in `agents/`.

## Next

Continue to [s00d-chapter-order-rationale.md](./s00d-chapter-order-rationale.md).

## Engineering Dataflow Baseline

```text
UserInput
    |
    v
PlanningStep
    |
    v
ModelReasoning
    |
    v
ToolExecution
    |
    v
StateAndMessageWriteback
    |
    v
CheckpointOrThreadState
```

Use this baseline while reading later chapters: mechanisms differ, but this loop skeleton stays stable.
