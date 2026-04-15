# Project Status

`learn-deep-agents` 当前已完成从“方法论蓝图”到“可运行教学项目”的闭环，可用于对外发布与持续迭代。

## 1) 当前完成度

### Core curriculum

- `docs/zh/s01`-`s12`：已全部升级为教程级正文（含最小实践、误区、回接主循环、官方延伸阅读）。
- `docs/zh/s00*`：总览、章节顺序、阅读顺序已齐全。
- `docs/zh/glossary.md`：包含术语定义与统一译法约定。

### Runnable examples

- `agents/s02`-`s11`：已提供与章节对齐的可运行示例。
- `requirements.txt`、`.env.example`：已提供运行依赖与环境变量模板。

### Web learning UI

- `web/`：已实现 `timeline` / `layers` / `compare` 三个视图（Hash 路由）。
- `web/data/chapters.json`：已维护章节元数据（summary、commonConfusion、officialLinks 等）。

### Quality and process

- 本地文档自检：`scripts/docs_check.py`
- CI：`.github/workflows/docs-check.yml`（PR/push 自动执行 docs check + web build）
- 开源元文件：`LICENSE`、`CONTRIBUTING.md`、Issue 模板、`RELEASE_NOTES.md`

## 2) 已实现能力（面向学习者）

- 按依赖顺序学习 Deep Agents 关键能力：
  - 基础：概念、环境、最小链路
  - 核心：规划、上下文卸载、子代理、长期记忆
  - 工程化：定制、后端、权限/HITL、可观测
  - 收束：CLI 与选型方法
- 可边读边跑：文档章节与 `agents/` 示例一一映射。
- 可视化导航：用 `web` 快速定位阶段、章节和相邻差异。

## 3) 发布建议（v0.1.0）

建议对外发布版本：`v0.1.0`  
定位：学习项目首个可用基线版本（curriculum + examples + web + quality gates）。

### Recommended release title

`v0.1.0: Tutorial-grade Deep Agents learning project baseline`

### Recommended release highlights

1. 完整中文教程主线（s01-s12）
2. 对齐章节的 Python 可运行示例（s02-s11）
3. Web 学习视图（timeline/layers/compare）
4. 本地与 CI 双重文档质量门禁

## 4) 建议下一阶段（Roadmap）

### v0.2.x (content refinement)

- 每章增加“章节测验题/自测清单”
- 关键章节补“常见报错 -> 诊断步骤”表格
- 英文文档轨（`docs/en`）对齐主线结构

### v0.3.x (engineering hardening)

- 从 Markdown frontmatter 自动生成 `web/data/chapters.json`
- 增加 `Makefile` 或 `justfile` 统一本地命令
- 添加可选的 markdown lint（保留轻量）

### v0.4.x (learning analytics / UX)

- Web 端增加学习进度保存（本地）
- 增加“章节对比跳转推荐”（从误区反推前置章节）

## 5) 发布前检查清单（可直接执行）

```bash
python scripts/docs_check.py
python -m py_compile agents/*.py
cd web && npm ci && npm run build
```

若以上通过，即可对外发布首版仓库。