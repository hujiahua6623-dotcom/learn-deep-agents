# s00d: Why This Chapter Order

The order is dependency-driven, not feature-popularity-driven.

## Why this sequence works

- You first need a minimal runnable path (`s01-s03`).
- Then you add long-task stability (`s04-s07`).
- Then you harden execution and operations (`s08-s11`).
- Finally you move to CLI usage and selection decisions (`s12`).

If learners skip straight to advanced chapters, terms become disconnected vocabulary.

## Dependency Logic (In One View)

```text
s01 ConceptBoundaries
        |
        v
s02 Environment
        |
        v
s03 MinimalLoop
        |
        v
s04 Planning
        |
        v
s05 ContextOffload
        |
        v
s06 Subagents
        |
        v
s07 Memory
        |
        v
s08 Customization
        |
        v
s09 Backends
        |
        v
s10 PermissionsHITL
        |
        v
s11 Observability
        |
        v
s12 CLISelection
```

## Why This Matters In Practice

- Without `s01-s03`, later chapters become isolated vocabulary.
- Without `s04-s07`, long tasks become unstable and context-heavy.
- Without `s08-s11`, demos do not translate to production-safe workflows.
- Without `s12`, teams struggle to operationalize and choose frameworks rationally.

## Reading Strategy

- Stay in order for first pass.
- If blocked, step back one chapter and verify:
  - mechanism purpose,
  - state/config surface,
  - minimal runnable behavior.

## Engineering Dependency View

```text
s01-s03 RunnableBase
        |
        v
s04-s07 ExecutionControl
        |
        v
s08-s10 SafetyControls
        |
        v
s11 Observability
        |
        v
s12 SelectionDecision
```

This order minimizes false debugging paths and improves production readiness incrementally.
