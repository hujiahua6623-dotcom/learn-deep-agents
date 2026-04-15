# English Docs (Synced Track)

This folder provides the English learning track for `learn-deep-agents`.
It now includes tutorial-grade chapter content for `s01-s12` and aligned bridge docs.

## Reading Order

1. [s00-architecture-overview.md](./s00-architecture-overview.md)
2. [s00d-chapter-order-rationale.md](./s00d-chapter-order-rationale.md)
3. [s00f-code-reading-order.md](./s00f-code-reading-order.md)
4. [s01-what-is-deep-agents.md](./s01-what-is-deep-agents.md) -> [s12-cli-and-comparison.md](./s12-cli-and-comparison.md)

If you get stuck, revisit:

- [glossary.md](./glossary.md)
- [entity-map.md](./entity-map.md)
- [teaching-scope.md](./teaching-scope.md)

## Sync Policy

- Chinese (`docs/zh`) remains the primary line during fast iteration.
- English docs mirror chapter IDs and structure to keep navigation consistent.
- When a chapter changes meaning in Chinese, update the corresponding English chapter in the same PR.

## Writing Consistency

- Keep terminology aligned with [`glossary.md`](./glossary.md).
- Prefer practical, loop-centered explanations over abstract summaries.
- For each chapter, preserve the same section structure used by the Chinese track.

## Inline Code Snippets (Minimal Practice)

Each mainline chapter (`s01-s12`) should embed **self-contained** Python or Bash fenced blocks inside `## Minimal Practice` so readers understand the API shape without opening `agents/` first. Rules:

- Label snippets as teaching excerpts; note when lines are omitted for readability.
- Keep the runnable script as a follow-up: `python agents/...` plus a one-line link to the full file.
- Keep total embedded code skimmable in one screen where possible (split into two small blocks if needed).
