# agents（每章最小示例）

与 `docs/zh/sNN-*.md` 对齐的可运行脚本。在**仓库根目录**执行：

```bash
pip install -r requirements.txt
cp .env.example .env   # 配置 ANTHROPIC_API_KEY 或 OPENAI_API_KEY
python agents/s02_env_check.py
python agents/s03_minimal_agent.py
```

## 脚本一览

| 章节 ID | 文件 | 说明 |
|---------|------|------|
| s02 | `s02_env_check.py` | 检查 Python / 包 / 环境变量（不调模型） |
| s03 | `s03_minimal_agent.py` | 最小 `create_deep_agent` + 自定义工具 |
| s04 | `s04_planning_tools.py` | 有 `TAVILY_API_KEY` 时对齐官方检索示例；否则离线规划练习 |
| s05 | `s05_filesystem_offload.py` | 引导使用内置文件工具卸载长文本 |
| s06 | `s06_subagent_delegate.py` | `subagents=[...]`；有 Tavily 时子代理带检索 |
| s07 | `s07_memory_session.py` | `InMemoryStore` + `CompositeBackend` 跨 `thread_id` |
| s08 | `s08_custom_prompt_tools.py` | `system_prompt` + `@tool` |
| s09 | `s09_backend_local_only.py` | `FilesystemBackend` + 临时目录 |
| s10 | `s10_hitl_stub.py` | `interrupt_on` + `MemorySaver`；`AUTO_APPROVE_HITL=1` 可非交互完成 |
| s11 | `s11_trace_invoke.py` | 设置 LangSmith 环境变量后一次 `invoke` |

阅读顺序见 [docs/zh/s00f-code-reading-order.md](../docs/zh/s00f-code-reading-order.md)。

## 依赖

见根目录 [`requirements.txt`](../requirements.txt)（`deepagents`、`python-dotenv`、`langgraph`、可选 `tavily-python`）。
