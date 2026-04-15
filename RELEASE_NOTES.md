# Release Notes

## v0.1.0 - Learning project baseline

Initial public baseline of `learn-deep-agents`.

### Added

- Full Chinese learning curriculum from `s01` to `s12` in tutorial-grade format.
- Companion runnable examples in `agents/` for `s02`-`s11`.
- Web learning interface (`timeline`, `layers`, `compare`) powered by `web/data/chapters.json`.
- Methodology and architecture docs:
  - `docs/zh/METHODOLOGY.md`
  - `docs/zh/INFORMATION-ARCHITECTURE.md`
  - `docs/zh/CHAPTER-TEMPLATE.md`
  - `docs/zh/PHASE2.md`
- Local docs quality checker: `scripts/docs_check.py`.
- CI workflow to run docs checks and web build on push/PR.

### Changed

- `README.md` now includes:
  - 7-day learning path
  - docs check usage
  - CI quality gate reference
- `web/data/chapters.json` updated with refined summaries and confusion points for all chapters.

### Publishing notes

- This release is intended for learning and iteration.
- API behavior should always be verified against official docs:
  - https://docs.langchain.com/deepagents
  - https://docs.langchain.com/oss/python/deepagents/quickstart
