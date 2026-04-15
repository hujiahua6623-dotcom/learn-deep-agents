# s05：文件系统与上下文管理

**章节 ID**：`s05` | **阶段**：B | **前置**：s04 | **对应示例（Phase 2）**：`agents/s05_filesystem_offload.py`

> 预计用时：25-40 分钟
> 完成标准：能用 3-5 句话说清本章新增机制、配置落点，并完成本章最小实践。


## 本章解决什么问题

理解 Deep Agents 如何把“大量中间信息”从热对话窗口中卸载出去。  
核心思想：**不是把信息删掉，而是把信息迁移到更合适的存储面（文件）**。

这章解决的实际痛点是：  
工具一旦返回长文本（搜索结果、日志、代码片段），如果全部堆在 `messages` 里，代理很快会出现上下文拥塞、遗忘和漂移。

## 核心概念

### 1) 上下文卸载（offload）

把长内容写入文件（如 `write_file`），在对话中只保留摘要、路径或短引用。  
这样做能让模型在后续轮次中把注意力放在“决策”而不是“反复搬运长文本”。

### 2) 虚拟文件系统不是普通聊天附件

Deep Agents 的文件工具走统一工具调用路径，既可读写，也可在后续步骤按需检索。  
它更像任务工作区，而不是一次性贴文本。

### 3) 与 s04 的关系

- s04 解决“步骤如何组织”；
- s05 解决“步骤产物放在哪里”。

两者配合后，长任务才会稳定：有计划，也有可持续的信息承载面。

## 状态与配置

| 类别 | 落点 | 本章关注点 |
|------|------|------------|
| 文件工具 | 内置能力（`read_file`/`write_file`/`edit_file` 等） | 是否把长文本外移到文件 |
| 运行后端 | `backend=...`（默认 StateBackend） | 本章先用默认，不先引入复杂沙箱 |
| 对话负载 | `messages` | 观察是否由“长文本”变为“摘要 + 文件引用” |

> 后端类型（State/Filesystem/Store/Sandbox）在 s09 系统展开；本章先聚焦“为何卸载、何时卸载”。

## 最小实践

以下为**教学摘录**，与 [`agents/s05_filesystem_offload.py`](../../agents/s05_filesystem_offload.py) 一致（省略 `sys.path` 与 `require_model_env` 等样板）。

```python
from deepagents import create_deep_agent
from agents._util import default_model, require_model_env

require_model_env()

# 装配最小 agent：模型 + 工具/子代理 + 策略。
agent = create_deep_agent(
    model=default_model(),
    tools=[],
    system_prompt=(
        "You have built-in filesystem tools. When the user gives a long list, "
        "write it to /scratch/long_input.txt using write_file, then read_file "
        "and reply with a one-line summary only."
    ),
)
long_list = "\n".join(f"item-{i}: placeholder text" for i in range(40))
# 通过 messages 触发一次完整执行回合。
result = agent.invoke(
    {
        "messages": [
            {
                "role": "user",
                "content": f"Here is a long list to archive:\n{long_list}",
            }
        ]
    }
)
# 读取最后一条消息作为当前回合输出。
print(result["messages"][-1].content)
```

### Step 1：运行本仓库示例

```bash
python agents/s05_filesystem_offload.py
```

**完整脚本**：[`agents/s05_filesystem_offload.py`](../../agents/s05_filesystem_offload.py)

这个脚本通过 prompt 显式引导代理：

1. 先把长列表写入 `/scratch/long_input.txt`；
2. 再读取文件并输出一行摘要。

### Step 2：关注“行为模式”而不是措辞

你要观察的不是“回答文字是否漂亮”，而是：

- 是否出现写文件再读文件的动作；
- 输出是否比输入明显更短、更聚焦；
- 后续回合是否能通过文件路径继续工作。

### Step 3：对照官方上下文工程思路

- [Deep Agents overview](https://docs.langchain.com/deepagents)
- [Context management for deepagents](https://blog.langchain.com/context-management-for-deepagents/)

## 回接主循环

文件读写依旧走标准循环：

1. 模型判断“内容太长，不宜留在热上下文”；
2. 调用文件工具写入工作区；
3. 把路径/摘要写回消息；
4. 后续按需再读文件继续推理。

所以 s05 的本质是：不改循环拓扑，只改**信息驻留策略**。

## 常见误区

1. **有文件工具就等于自动持久化到磁盘。**  
   纠正：要区分默认 StateBackend（线程级）与你显式配置的持久化后端。

2. **把所有内容都写文件，消息里什么都不留。**  
   纠正：至少保留摘要和关键路径，否则后续决策会失去上下文线索。

3. **把文件层当数据库。**  
   纠正：文件层适合工件与中间材料，不等于结构化检索系统。

4. **一上来就接复杂沙箱。**  
   纠正：先把 offload 行为跑通，再进入 s09 做后端隔离与安全强化。

## 官方延伸阅读

- [Deep Agents overview](https://docs.langchain.com/deepagents)
- [Context management for deepagents（博客）](https://blog.langchain.com/context-management-for-deepagents/)
- [Backends](https://docs.langchain.com/oss/python/deepagents/backends)

## 与下一章（s06）的差异

| s05 | s06 |
|-----|-----|
| 同一代理线程内做信息卸载 | 子代理隔离：把子任务放到独立上下文执行 |

## 工程补充：上下文卸载数据流

```text
长文本或中间结果
        |
        v
写入文件工作区
        |
        v
主消息仅保留摘要与路径
        |
        v
下一轮继续推理
```

## 配置落点速记

- 文件工具的 root 目录与可访问范围应显式配置。
- 消息里至少保留“摘要 + 文件路径”，不要只留路径。
- 评估上下文长度时，把工具输出和消息历史一起核算。

## 生产建议与下一章衔接

- 把“何时写文件、何时只写摘要”写入团队约定，减少风格漂移。
- 进入 `s06` 前，先明确哪些子任务必须隔离上下文而不是仅写文件。
