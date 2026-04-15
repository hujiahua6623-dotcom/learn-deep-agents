#!/usr/bin/env python3
"""Lightweight docs quality checks for learn-deep-agents."""

from __future__ import annotations

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs" / "zh"
DOCS_EN = ROOT / "docs" / "en"

REQUIRED_SECTIONS = [
    "## 本章解决什么问题",
    "## 核心概念",
    "## 状态与配置",
    "## 最小实践",
    "## 回接主循环",
    "## 常见误区",
    "## 官方延伸阅读",
]

REQUIRED_EN_SECTIONS = [
    "## Problem This Chapter Solves",
    "## Core Concepts",
    "## State and Configuration Surface",
    "## Minimal Practice",
    "## How It Reconnects To The Main Loop",
    "## Common Mistakes",
    "## Official Reading",
]


def iter_markdown_files() -> list[Path]:
    return [
        p
        for p in ROOT.rglob("*.md")
        if "node_modules" not in p.parts and "dist" not in p.parts
    ]


def check_local_links(files: list[Path]) -> list[str]:
    pat = re.compile(r"\[[^\]]+\]\(([^)]+)\)")
    errors: list[str] = []
    for f in files:
        text = f.read_text(encoding="utf-8")
        for m in pat.finditer(text):
            target = m.group(1).strip()
            if not target or target.startswith(("http://", "https://", "#")):
                continue
            target = target.split("#", 1)[0]
            p = (f.parent / target).resolve()
            if not p.exists():
                errors.append(f"{f.relative_to(ROOT)} -> {target}")
    return errors


def check_chapter_structure() -> list[str]:
    errors: list[str] = []
    for i in range(1, 13):
        matches = list(DOCS.glob(f"s{i:02d}-*.md"))
        if not matches:
            errors.append(f"missing file for s{i:02d}")
            continue
        f = matches[0]
        t = f.read_text(encoding="utf-8")
        for sec in REQUIRED_SECTIONS:
            if sec not in t:
                errors.append(f"{f.relative_to(ROOT)} missing section: {sec}")
    return errors


def check_en_chapter_structure() -> list[str]:
    errors: list[str] = []
    for i in range(1, 13):
        matches = list(DOCS_EN.glob(f"s{i:02d}-*.md"))
        if not matches:
            errors.append(f"missing English file for s{i:02d}")
            continue
        f = matches[0]
        t = f.read_text(encoding="utf-8")
        for sec in REQUIRED_EN_SECTIONS:
            if sec not in t:
                errors.append(f"{f.relative_to(ROOT)} missing section: {sec}")
    return errors


def main() -> int:
    files = iter_markdown_files()
    link_errors = check_local_links(files)
    structure_errors = check_chapter_structure()
    en_structure_errors = check_en_chapter_structure()

    if not link_errors and not structure_errors and not en_structure_errors:
        print("docs_check: OK")
        return 0

    print("docs_check: FAILED")
    for e in link_errors:
        print("LINK:", e)
    for e in structure_errors:
        print("STRUCT:", e)
    for e in en_structure_errors:
        print("EN_STRUCT:", e)
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
