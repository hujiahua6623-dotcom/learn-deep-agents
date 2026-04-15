# 一期（Phase 1）交付定义、验收与风险

本文档对应仓库 **方法论 + 课程蓝图 + 信息架构** 阶段；**不包含** `agents/` 可运行脚本与 `web/` 完整实现的强制交付（列为 Phase 2）。

## 1. Phase 1 已交付物（验收口径）

| 交付物 | 路径 | 验收标准 |
|--------|------|----------|
| 方法论清单 | [METHODOLOGY.md](./METHODOLOGY.md) | 可独立指导「如何再做一个 learn-* 教学仓库」 |
| 文档/Web 双轨架构 | [INFORMATION-ARCHITECTURE.md](./INFORMATION-ARCHITECTURE.md) | 含路由、字段、`chapters.json` 约定 |
| 全局总览 + 顺序 rationale + 阅读顺序 | `s00*.md` | 新人可按顺序阅读不迷路 |
| 主课草案（≥8 章实质内容） | `s01`–`s12` | 每章含：动机、概念、状态/配置、回接循环、误区、官方链接；且可串读 |
| 辅助参考 | `glossary.md`、`entity-map.md`、`teaching-scope.md` | 术语与边界清晰 |
| 章节规范 | [CHAPTER-TEMPLATE.md](./CHAPTER-TEMPLATE.md) | 含模板结构与发布前 checklist |
| 仓库入口 | [README.md](../../README.md) | 指向主路径与核心文档 |
| Web 元数据骨架 | [web/data/chapters.json](../../web/data/chapters.json) | 字段完整，与 `s01`–`s12` 一致 |
| Web 实现说明 | [web/README.md](../../web/README.md) | timeline/layers/compare 职责与实现顺序 |

**数量验收**：主章节 **12 章（s01–s12）** + **s00 三件套** + 辅助文档 = 满足计划「至少 8 章草案 + s00 + 桥接」。

## 2. Phase 2 交付（已实现）

- **依赖与配置**：根目录 `requirements.txt`、`.env.example`、`.gitignore`（含 `.venv/`、`web/node_modules/`、`web/dist/`）。
- **示例**：`agents/s02_env_check.py` … `agents/s11_trace_invoke.py` 及 `_util.py`；说明见 [`agents/README.md`](../../agents/README.md)。
- **Web**：`web/` 下 Vite 应用 + `npm run dev`；路由见 [`web/README.md`](../../web/README.md) 与 [PHASE2.md](./PHASE2.md)。
- **CI**：仍为可选（Markdown 链接检查等）。

## 3. 风险与控制

| 风险 | 影响 | 控制策略 |
|------|------|----------|
| **范围膨胀**成泛 LangChain 教程 | 学习者失去主线 | 严格 [teaching-scope.md](./teaching-scope.md)；每章只链到 deep-agents 必要概念 |
| **官方 API/文档变更** | 示例失效、术语漂移 | 章节顶部注明版本策略；优先链官方子页；词表与链接季度巡检 |
| **只读文档无可运行物** | 信任度低 | Phase 2 已提供 `agents/s02`–`s11`；仍建议每章链官方 Quickstart 作对照 |
| **Web 与文档双源不一致** | 路径错误 | 以 `chapters.json` 为单一数据源；或从 Markdown frontmatter 生成 JSON |
| **安全示例误导** | 用户复制到生产 | s09–s10 强调默认非生产；示例默认无云凭据、无任意执行 |

## 4. 维护节奏建议

- **每月**：抽查官方 Quickstart 与 overview 链接；更新 `chapters.json` 的 `officialLinks`。
- **每季度**：通读 s00 + s01–s03，保证入门路径仍是最短正确路径。

## 5. Phase 1 完成声明

当「第 1 节表格」中所有项在仓库中可查且链接有效（相对路径），即 **Phase 1 方法论与一期蓝图** 完成；可进入 Phase 2 编码与站点实现。
