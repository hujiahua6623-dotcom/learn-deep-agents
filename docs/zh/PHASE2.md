# Phase 2：可运行示例与 Web 站点

Phase 2 在 Phase 1 文档骨架之上补齐：

1. **Python 依赖**：根目录 [`requirements.txt`](../../requirements.txt)、[`../../.env.example`](../../.env.example)。
2. **示例脚本**：[`agents/`](../../agents/) 下 `s02`–`s11` 与章节对齐（`s01`/`s12` 仍以文档与官方 CLI 为主）。
3. **Web**：[`web/`](../../web/) 使用 Vite 读取 [`web/data/chapters.json`](../../web/data/chapters.json)，提供 timeline / layers / compare。

## 运行约定

- 在**仓库根目录**执行 `python agents/<name>.py`。
- 脚本开头将仓库根插入 `sys.path`，以便复用 [`agents/_util.py`](../../agents/_util.py)。

## 与官方文档的关系

示例以 [Deep Agents Quickstart](https://docs.langchain.com/oss/python/deepagents/quickstart) 与 [Customization](https://docs.langchain.com/oss/python/deepagents/customization) 为锚；若 SDK 升级导致 API 变化，请优先以官方为准并更新本仓库示例。

## 维护

- 更新章节元数据时同步修改 [`web/data/chapters.json`](../../web/data/chapters.json)。
- 可选 CI：`npm run build`（`web/`）与 `python -m py_compile agents/*.py`。
