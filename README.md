# learn-deep-agents

中文主线 | [English docs](docs/en/README.md)

从零系统学习 **LangChain Deep Agents** 的教学型仓库：中文文档主线 + **可运行** `agents/` 示例 + **Next 教学站**（学习 / 源码 / 演练）与 **Vite** 轻量文档站（timeline / layers / compare）并存。

## 你在学什么

**Deep Agents** 是面向复杂、多步、长程任务的 **agent harness（代理脚手架）**：在工具调用循环之上，整合规划、子代理、上下文与文件系统、记忆与工程化能力（权限、人审、观测等）。官方介绍见 [LangChain Deep Agents](https://www.langchain.com/deep-agents)；文档入口见 [Deep Agents overview](https://docs.langchain.com/deepagents)。

本仓库**不追求**覆盖整个 LangChain 生态，只围绕 deep-agents 的**主干机制**与**官方文档对齐**的学习路径。

## 适合谁

- 已会用 Python，想**按依赖顺序**理解 deep-agents，而不是碎片化搜博客。
- 希望对照 **learn-claude-code** 式结构：总览 → 章节 rationale → 代码阅读顺序 → 分阶段章节。

## 推荐阅读顺序（不要随机跳章）

1. [docs/zh/s00-architecture-overview.md](docs/zh/s00-architecture-overview.md) — 全局地图与四阶段。
2. [docs/zh/s00d-chapter-order-rationale.md](docs/zh/s00d-chapter-order-rationale.md) — 为什么是这个顺序。
3. [docs/zh/s00f-code-reading-order.md](docs/zh/s00f-code-reading-order.md) — 读文档与后续 `agents/` 示例的顺序。
4. 按阶段依次阅读 [docs/zh/s01-what-is-deep-agents.md](docs/zh/s01-what-is-deep-agents.md) → … → [docs/zh/s12-cli-and-comparison.md](docs/zh/s12-cli-and-comparison.md)。

建议先完整读完 `s01`（教程级概念与边界）再进入 `s02/s03`，这样后续术语不会漂浮。

迷路时回到：[docs/zh/glossary.md](docs/zh/glossary.md)、[docs/zh/entity-map.md](docs/zh/entity-map.md)、[docs/zh/teaching-scope.md](docs/zh/teaching-scope.md)。

## 7 天学习路径（建议）

- Day 1：`s00` 总览三件套（`s00` / `s00d` / `s00f`），建立地图
- Day 2：`s01` + `s02`，完成概念边界与环境可运行
- Day 3：`s03` + `s04`，跑通最小链路并理解规划
- Day 4：`s05` + `s06`，掌握上下文卸载与子代理隔离
- Day 5：`s07` + `s08`，掌握长期记忆与定制策略
- Day 6：`s09` + `s10`，完成后端边界与权限/HITL 安全面
- Day 7：`s11` + `s12`，建立调试闭环与选型结论

## 教学方法论

可复用的组织原则（对标 learn-claude-code 的抽象）见 [docs/zh/METHODOLOGY.md](docs/zh/METHODOLOGY.md)。

## English track

- Synced English docs entry: [docs/en/README.md](docs/en/README.md)
- Includes `s00` bridge docs + tutorial-grade `s01-s12` chapter set with matched IDs.

## 仓库结构

```text
learn-deep-agents/
├── README.md
├── requirements.txt
├── .env.example
├── docs/zh/             # 中文主课与桥接文档
├── agents/              # 与章节对齐的可运行示例
├── web-next/            # Next 教学站（推荐）：章节三视图 + 构建期抽取
└── web/                 # Vite 轻量站：docs 阅读 / timeline / layers / compare
```

## 快速开始（Phase 2）

```bash
cd learn-deep-agents
python3 -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env   # 填入 ANTHROPIC_API_KEY 或 OPENAI_API_KEY
python agents/s02_env_check.py
python agents/s03_minimal_agent.py
```

可选：使用 GLM（智谱，Anthropic 兼容）时，可在 `.env` 中配置：

```bash
ANTHROPIC_API_KEY=你的智谱key
ANTHROPIC_BASE_URL=https://open.bigmodel.cn/api/anthropic
MODEL_ID=glm-4.7
```

- **Tavily**（可选）：配置 `TAVILY_API_KEY` 后，`s04_planning_tools.py` / `s06_subagent_delegate.py` 会走联网检索分支。
- **LangSmith**（可选）：配置 `LANGSMITH_API_KEY` 后运行 `s11_trace_invoke.py`。
- **人审自动放行**（可选）：`AUTO_APPROVE_HITL=1 python agents/s10_hitl_stub.py`

## 文档与模板

- 主课：`s00` + `s01`–`s12`（见 `docs/zh/`）。
- 当前状态：`s01`–`s12` 均已升级为教程级正文，可连续学习。
- 章节模板与验收：[docs/zh/CHAPTER-TEMPLATE.md](docs/zh/CHAPTER-TEMPLATE.md)。
- 一期交付与风险：[docs/zh/PHASE1-DELIVERABLES.md](docs/zh/PHASE1-DELIVERABLES.md)。
- **Phase 2 说明**：[docs/zh/PHASE2.md](docs/zh/PHASE2.md)。
- 项目收官状态：[PROJECT_STATUS.md](PROJECT_STATUS.md)。

## Web：Next 教学站（推荐）

```bash
cd web-next && npm install && npm run dev
```

浏览器打开 `http://localhost:3000`，进入 `/zh/chapters` 按章节查看 **学习 / 源码 / 演练**（演练为纯前端剧本，不消耗 API）。说明见 [web-next/README.md](web-next/README.md)。

## Web：Vite 轻量文档站

```bash
cd web && npm install && npm run dev
```

使用 Hash 路由：`#/zh/docs?doc=docs/zh/s00-architecture-overview.md`、`#/zh/timeline`、`#/zh/layers`、`#/zh/compare?from=s03&to=s04`。说明见 [web/README.md](web/README.md)；字段见 [docs/zh/INFORMATION-ARCHITECTURE.md](docs/zh/INFORMATION-ARCHITECTURE.md)。

## 文档自检

```bash
python scripts/docs_check.py
```

该脚本会检查两类问题：本地 Markdown 坏链、`s01-s12` 是否缺少核心章节结构。

CI 已配置为在 PR / push 自动执行文档自检，以及 `web`（Vite）与 `web-next`（Next）构建，见 [`.github/workflows/docs-check.yml`](.github/workflows/docs-check.yml)。

## 许可证

- 开源协议：[`MIT`](LICENSE)
- 贡献指南：[`CONTRIBUTING.md`](CONTRIBUTING.md)
- 发布说明：[`RELEASE_NOTES.md`](RELEASE_NOTES.md)
