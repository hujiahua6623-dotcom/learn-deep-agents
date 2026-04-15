# s02：环境与安装

**章节 ID**：`s02` | **阶段**：A | **前置**：s01 | **对应示例（Phase 2）**：`agents/s02_env_check.py`

> 预计用时：20-30 分钟
> 完成标准：能用 3-5 句话说清本章新增机制、配置落点，并完成本章最小实践。


## 本章解决什么问题

把“能读文档”推进到“能跑起来”。

上一章你已经知道 Deep Agents 的定位；这一章要解决的是**环境可复现**。  
如果环境不干净，后面你会把大量时间浪费在“到底是概念没懂，还是依赖没装对”这种假问题上。

本章完成后，你应该具备两个能力：

1. 能快速判断本机是否满足 Deep Agents 最小运行条件；
2. 能在仓库内用统一命令完成依赖安装和 API Key 检查。

## 核心概念

### 1) Tool calling 是硬前提

Deep Agents 本质是“模型决策 + 工具执行 + 写回循环”。  
如果模型不支持 tool calling，代理就无法稳定触发工具路径，很多能力会直接退化。

### 2) Provider:model 字符串

官方 Quickstart 使用 `provider:model` 形式指定模型，例如：

- `anthropic:claude-sonnet-4-6`
- `openai:gpt-5.4`

这不是语法细节，而是你后面定位问题的第一观察点：  
“是 provider key 问题、模型名问题，还是代码逻辑问题？”

### 3) 可选依赖与最小依赖

- **最小依赖**：`deepagents`（再加本仓库用到的 `python-dotenv`、`langgraph`）。
- **可选依赖**：`tavily-python`（仅用于联网检索示例，如 s04/s06）。

先保证最小依赖可跑，再加可选能力，排错成本会低很多。

## 状态与配置

| 类别 | 落点 | 本仓库约定 |
|------|------|-------------|
| Python 版本 | 本地解释器 | 推荐 3.10+ |
| 依赖 | `requirements.txt` | `pip install -r requirements.txt` |
| 模型 key | `.env` 或系统环境 | 至少配置 `ANTHROPIC_API_KEY` 或 `OPENAI_API_KEY` |
| 搜索 key（可选） | `.env` 或系统环境 | `TAVILY_API_KEY`，仅 s04/s06 需要 |
| 默认模型（可选） | `DEEPAGENTS_MODEL` | 不配时走仓库默认值 |

> 字段以官方当前 API 为准；如果官方改名，优先对齐官方文档并同步更新本仓库。

## 最小实践

以下为**教学摘录**，与 [`agents/s02_env_check.py`](../../agents/s02_env_check.py) 核心逻辑一致（已省略 shebang 与 `sys.path` 细节）；完整可运行版本见该脚本。

```python
import importlib.util
import sys

print("Python:", sys.version.split()[0])
if importlib.util.find_spec("deepagents") is None:
    print("FAIL: install deepagents (pip install -r requirements.txt)", file=sys.stderr)
    sys.exit(1)
print("OK: deepagents importable")

from agents._util import load_dotenv

load_dotenv()
import os

if os.environ.get("ANTHROPIC_API_KEY") or os.environ.get("OPENAI_API_KEY"):
    print("OK: model API key detected")
else:
    print("WARN: set ANTHROPIC_API_KEY or OPENAI_API_KEY before s03")

if os.environ.get("TAVILY_API_KEY"):
    print("OK: TAVILY_API_KEY set (optional for s04/s06)")
```

### Step 1：创建并激活虚拟环境

在仓库根目录执行：

```bash
python3 -m venv .venv
source .venv/bin/activate
```

（Windows 用 `.venv\\Scripts\\activate`）

### Step 2：安装依赖

```bash
pip install -r requirements.txt
```

### Step 3：配置环境变量

```bash
cp .env.example .env
```

至少填一项模型 key：

- `ANTHROPIC_API_KEY=...` 或
- `OPENAI_API_KEY=...`

若你准备跑联网检索示例，再填：

- `TAVILY_API_KEY=...`

### Step 4：运行环境自检脚本

```bash
python agents/s02_env_check.py
```

预期现象：

- 显示 Python 版本；
- 显示 `deepagents` 可导入；
- 显示模型 key 是否存在；
- 未配置 Tavily 时会给出 `INFO`，不是错误。

### Step 5：对齐官方 Quickstart

完成后，再看官方 Quickstart 的 Step 1-2，你会更容易映射每一步：

- [Quickstart](https://docs.langchain.com/oss/python/deepagents/quickstart)

## 回接主循环

环境配置本身不改变代理循环，但它决定你能否**真实观察**循环：

- 没有模型 key：无法进入 `invoke`；
- 模型不支持 tool calling：工具链路不可用；
- 依赖不完整：你会在 import 阶段失败，根本看不到运行时行为。

所以 s02 的价值不是“配置本身”，而是把后续学习变成可验证、可复现实验。

## 常见误区

1. **只装 `langchain`，没装 `deepagents`。**  
   现象：`from deepagents import create_deep_agent` 失败。

2. **把 `.env` 放好了，但脚本读取路径不一致。**  
   本仓库脚本通过 `agents/_util.py` 从仓库根加载 `.env`，建议始终在仓库根运行 `python agents/...`。

3. **只配了模型 key，直接跑 s04/s06。**  
   这两章联网分支需要 `TAVILY_API_KEY`；没配时应预期走离线分支。

4. **把“环境问题”误判成“模型太笨”。**  
   排错顺序建议固定：版本 -> 依赖 -> key -> 模型字符串 -> 代码逻辑。

5. **在全局 Python 装依赖，导致项目间污染。**  
   建议总是使用项目虚拟环境，避免“今天能跑、明天不能跑”。

## 官方延伸阅读

- [Quickstart](https://docs.langchain.com/oss/python/deepagents/quickstart)
- [Models](https://docs.langchain.com/oss/python/deepagents/models)
- [Customization](https://docs.langchain.com/oss/python/deepagents/customization)（后续会在 s08 展开）

## 与下一章（s03）的差异

| s02 | s03 |
|-----|-----|
| 环境与依赖：确保“能跑” | 第一条最小代理路径：`create_deep_agent` + `invoke` |

## 工程补充：s02 环境验证流

```text
依赖安装
    |
    v
环境变量与 API Key
    |
    v
provider:model 校验
    |
    v
s03 最小调用冒烟
```

## 配置落点速记

- `.env`：模型 provider 所需 key、可选 Tavily、可选 LangSmith。
- Python 环境：固定虚拟环境与依赖版本，避免跨项目污染。
- 启动目录：建议从仓库根运行 `python agents/...`，确保路径与 dotenv 一致。

## 生产建议与下一章衔接

- 把 s02 的检查过程固化为 CI preflight（依赖可装、关键变量存在）。
- 进入 `s03` 前，先保证“最小调用”可复现，再增加复杂配置。
