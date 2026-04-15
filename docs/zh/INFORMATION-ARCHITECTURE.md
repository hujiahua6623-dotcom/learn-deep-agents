# learn-deep-agents 信息架构：文档 + Web 双轨

本文定义仓库内**文档树**与 **Web 教学站点**的职责划分、数据字段与路由约定，便于后续实现 `web/` 时与 `docs/zh/` 保持同源思路。

## 1. 设计原则

| 原则 | 说明 |
|------|------|
| **单一主线** | 中文文档 `docs/zh/` 为一期主线路径；其他语言可后续对齐目录与编号。 |
| **Web 不替代文档** | Web 呈现「路径、阶段、对比」，深度正文仍以 Markdown 为主或经构建同步。 |
| **章节编号稳定** | `s00` 总览与桥接；`s01`…`s12` 为一期主课；扩展用 `s13+` 或附录。 |

## 2. 文档树（一期）

```text
learn-deep-agents/
├── README.md                 # 入口：承诺、受众、最快路径、仓库结构
├── docs/zh/
│   ├── METHODOLOGY.md        # 可复用方法论
│   ├── INFORMATION-ARCHITECTURE.md  # 本文
│   ├── CHAPTER-TEMPLATE.md   # 章节模板与验收
│   ├── PHASE1-DELIVERABLES.md # 一期验收与风险
│   ├── s00-architecture-overview.md
│   ├── s00d-chapter-order-rationale.md
│   ├── s00f-code-reading-order.md
│   ├── glossary.md
│   ├── teaching-scope.md
│   ├── entity-map.md
│   ├── s01-what-is-deep-agents.md … s12-cli-and-comparison.md
├── agents/                   # 每章最小可运行示例（Phase 2 填充）
└── web/                      # 可视化站点（Phase 2 实现）
```

## 3. Web 站点：页面与职责

| 路由 | 页面名 | 职责 | 主要信息源（建议） |
|------|--------|------|-------------------|
| `/` | 首页 | 语言/路径入口、指向主文档或 `/zh` | `README.md` |
| `/zh` | 中文入口 | 四阶段卡片、推荐阅读顺序链接 | `s00-architecture-overview.md` |
| `/zh/timeline` | 时间线 | 按章节顺序展示：标题、一句摘要、预计难度、官方延伸阅读链接 | `docs/zh`  frontmatter 或 `chapters.json`（待建） |
| `/zh/layers` | 阶段地图 | 四阶段边界、每阶段包含章节 ID、阶段目标一句话 | `s00d-chapter-order-rationale.md` 中的阶段表 |
| `/zh/compare` | 相邻对比 | `sNN` 与 `sNN+1`：新增能力、新增状态/配置、常见混淆点 | 各章「与上一章差异」小节 |

### 3.1 建议的章节元数据字段（供 timeline / layers 消费）

实现 Web 时可采用 `web/data/chapters.json`（或从 Markdown frontmatter 生成）：

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | string | 如 `s01` |
| `stage` | `A` \| `B` \| `C` \| `D` | 四阶段 |
| `title` | string | 中文标题 |
| `summary` | string | 一句话（≤120 字） |
| `docPath` | string | 相对仓库路径，如 `docs/zh/s01-intro.md` |
| `agentExample` | string? | 对应 `agents/` 脚本路径，可无 |
| `dependsOn` | string[] | 前置章节 id |
| `officialLinks` | {label,url}[] | 指向 LangChain Deep Agents 官方文档 |
| `difficulty` | `1`–`3` | 可选，供 timeline 排序提示 |

### 3.2 compare 页面对字段需求

| 字段 | 说明 |
|------|------|
| `fromChapter` / `toChapter` | 对比对，默认 `sNN` → `sNN+1` |
| `addsMechanism` | 本章相对上一章**新增**的机制列表 |
| `stateOrConfig` | 新增或变化的配置/状态（环境变量、构造参数等） |
| `commonConfusion` | 与相邻概念易混点（如子代理 vs 工具链） |

## 4. 与 learn-claude-code 的对齐关系

| learn-claude-code | learn-deep-agents |
|-------------------|-------------------|
| `docs/en` / `docs/zh` | 一期以 `docs/zh` 为主 |
| `agents/sXX_*.py` | `agents/s02`…`s11` 可运行示例（见仓库根 `agents/`） |
| `web`: timeline / layers / compare | Hash 路由 + `web/data/chapters.json`（Vite 实现） |

## 5. 维护顺序（建议）

1. 章节变更时同步更新 `web/data/chapters.json` 与 `docs/zh/s00-architecture-overview.md` 中的表格。
2. 可选：用脚本从 Markdown frontmatter 生成 `chapters.json`，避免双源。
3. 发布前运行 `cd web && npm run build` 与关键 `agents/*.py` 冒烟（需 API Key）。

---

更细的一期验收口径见 [PHASE1-DELIVERABLES.md](./PHASE1-DELIVERABLES.md)。
