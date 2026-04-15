# s00f: Code Reading Order

Read docs first, then examples.

## Recommended sequence

1. s00 -> s00d -> s00f
2. s01 -> s12 in order
3. For each chapter, run the mapped `agents/sXX_*.py` example

## Per-Chapter Reading Template

When reading a chapter + script pair, keep this fixed loop:

1. mechanism problem statement,
2. core terms,
3. config/state surface,
4. minimal practice execution,
5. common mistakes and correction.

## 7-Day Rhythm

- Day 1: s00/s00d/s00f
- Day 2: s01+s02
- Day 3: s03+s04
- Day 4: s05+s06
- Day 5: s07+s08
- Day 6: s09+s10
- Day 7: s11+s12

## Execution Rule

Run scripts from repository root:

```bash
python agents/<script_name>.py
```

This ensures `.env` loading and path assumptions are consistent with project tooling.

## Engineering Walkthrough Loop

```text
ReadChapterMarkdown
        |
        v
RunMappedAgentSample
        |
        v
InspectStateAndConfigSurface
        |
        v
CompareExpectedVsTrace
        |
        v
UpdateTeamRunbook
```

Treat chapter reading as a repeatable debugging workflow, not passive reading.
