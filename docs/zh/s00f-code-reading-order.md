# s00f：阅读顺序（文档与代码）

> 结论：**先按章节读 Markdown，再打开对应 `agents/` 示例**；代码阅读顺序与课程顺序一致，不按文件长度跳读。

## 文档阅读顺序

1. [s00-architecture-overview.md](./s00-architecture-overview.md)
2. 本文（s00f）
3. 按编号顺序 [s01](./s01-what-is-deep-agents.md) → [s12](./s12-cli-and-comparison.md)
4. 卡住时循环：[glossary.md](./glossary.md) → [entity-map.md](./entity-map.md) → 当前章的前一章

## 7 天节奏（可选）

- Day 1：`s00` / `s00d` / `s00f`
- Day 2：`s01` + `s02`
- Day 3：`s03` + `s04`
- Day 4：`s05` + `s06`
- Day 5：`s07` + `s08`
- Day 6：`s09` + `s10`
- Day 7：`s11` + `s12`

建议每天最后用 5 分钟写下：本日章节“新增机制 + 配置落点 + 一条误区”。

## 单章 Markdown 建议读法

每章（成稿后）按统一模板阅读，见 [CHAPTER-TEMPLATE.md](./CHAPTER-TEMPLATE.md)：

- 动机 → 术语 → 心智模型 → 状态/配置 → 最小示例 → 回接主路径 → 误区 → 延伸阅读

## `agents/` 代码阅读顺序（Phase 2）

在仓库根目录执行：`python agents/<script>.py`（已把仓库根插入 `sys.path`，可 `from agents._util import …`）。

| 章节 ID | 脚本 | 读代码顺序 |
|---------|------|------------|
| s02 | `agents/s02_env_check.py` | 仅环境检查，无模型调用 |
| s03 | `agents/s03_minimal_agent.py` | `sys.path` → 工具 → `create_deep_agent` → `invoke` → `main` |
| s04 | `agents/s04_planning_tools.py` | 有/无 `TAVILY_API_KEY` 两分支；关注规划与工具写回 |
| s05 | `agents/s05_filesystem_offload.py` | 先读 prompt 要求，再看 `invoke` 与内置文件工具 |
| s06 | `agents/s06_subagent_delegate.py` | 先读 `subagents` 字典，再读主 `system_prompt` |
| s07 | `agents/s07_memory_session.py` | `InMemoryStore` / `CompositeBackend` / 两次 `thread_id` |
| s08 | `agents/s08_custom_prompt_tools.py` | `@tool` → `system_prompt` → `invoke` |
| s09 | `agents/s09_backend_local_only.py` | 临时目录 + `FilesystemBackend(virtual_mode=True)` |
| s10 | `agents/s10_hitl_stub.py` | `MemorySaver` + `interrupt_on` +（可选）`Command(resume=…)` |
| s11 | `agents/s11_trace_invoke.py` | 环境变量 → 最小工具 → `invoke` |

通用顺序：**状态/配置 → 工具 → `create_deep_agent` → `invoke` → `main`**。

**不要**：先读 `web/` 再猜主线；把多个章节脚本混读成「平面代码池」。

## 与 Web 可视化配合

- 第一遍跟课：用 Web 的 **timeline** 看顺序与一句摘要。
- 阶段混淆：用 **layers** 看 s01–s03 / s04–s07 / … 边界。
- 相邻概念混：用 **compare** 看 sNN 与 sNN+1 的差异表。

详见 [INFORMATION-ARCHITECTURE.md](./INFORMATION-ARCHITECTURE.md) 与 [web/README.md](../../web/README.md)。

## 工程级代码走读方法（推荐给团队 Onboarding）

```text
先读章节 Markdown
        |
        v
运行对应 agents 示例
        |
        v
记录状态与配置落点
        |
        v
对比期望输出与真实轨迹
        |
        v
更新团队排障笔记
```

按这个顺序的价值是：把“看懂文档”变成“可复现实验 + 可解释轨迹”的工程闭环。

## 生产化排障起手顺序

1. 先验证运行前提：模型 key / provider:model / 依赖安装是否一致。
2. 再看执行路径：是否真的发生工具调用与写回。
3. 最后看高级机制：后端、权限、人审、记忆是否引入了额外约束。

这个顺序可以显著降低“把基础错误误判成框架缺陷”的概率。

---

从 [s01-what-is-deep-agents.md](./s01-what-is-deep-agents.md) 开始。
