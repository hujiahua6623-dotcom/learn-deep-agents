# Contributing

Thanks for helping improve `learn-deep-agents`.

## Scope and style

- Keep the repository focused on Deep Agents learning content.
- Prefer small, focused pull requests.
- For docs chapters (`docs/zh/s01`-`s12`), follow `docs/zh/CHAPTER-TEMPLATE.md`.
- Keep examples in `agents/` aligned with chapter IDs and behavior.

## Local setup

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

cd web
npm install
```

## Before opening a PR

Run these checks from repository root:

```bash
python scripts/docs_check.py
python -m py_compile agents/*.py
cd web && npm run build
```

## Documentation changes

- If you update chapter meaning or sequence, sync:
  - `web/data/chapters.json`
  - `README.md` if learning path changes
- Keep external links pointing to official LangChain docs when possible.

## Commit and PR guidance

- Use clear, imperative commit messages (`update s06 tutorial section`, `add docs check script`).
- In PR description include:
  - What changed
  - Why it changed
  - How you validated it locally

## Security and safety notes

- Do not add real API keys or secrets.
- Avoid adding examples that encourage unrestricted host execution.
- Keep security guidance in `s09`/`s10` consistent with current examples.
