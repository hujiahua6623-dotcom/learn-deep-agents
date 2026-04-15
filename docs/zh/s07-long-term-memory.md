# s07：长期记忆（Long-term memory）

**章节 ID**：`s07` | **阶段**：B | **前置**：s06 | **对应示例（Phase 2）**：`agents/s07_memory_session.py`

> 预计用时：25-40 分钟
> 完成标准：能用 3-5 句话说清本章新增机制、配置落点，并完成本章最小实践。


## 本章解决什么问题

解决“会话结束后，代理还应该记住什么”。

s07 的核心不是“让代理记住越多越好”，而是建立长期记忆的基本工程观：

- 会话内状态与跨会话记忆必须分层；
- 记忆要有作用域（agent/user/tenant）；
- 记忆要可审计、可更新、可收敛。

## 核心概念

### 1) 长期记忆不是会话历史回放

会话历史（thread 内消息）解决“本轮上下文连续性”；  
长期记忆解决“跨线程、跨时间的稳定约束和偏好”。

### 2) 记忆要先定义作用域

官方内存模式强调“谁共享同一份记忆”这个问题。常见作用域：

- **agent-scoped**：整个助手共享一份记忆；
- **user-scoped**：每个用户有独立记忆。

如果作用域没先设计，后面很容易出现串记忆或污染。

### 3) 记忆与文件工件分工不同

- 文件工件：偏过程材料、证据、草稿；
- 长期记忆：偏稳定偏好、长期规则、复用知识。

两者可以协作，但不能互相替代。

## 状态与配置

| 类别 | 落点 | 本章关注点 |
|------|------|------------|
| 记忆入口 | `memory=[...]` | 指定要加载/维护的记忆文件路径 |
| 存储后端 | `StoreBackend` / `CompositeBackend` + `store` | 决定是否跨线程持久 |
| 命名空间 | `namespace=lambda rt: (...)` | 控制记忆作用域（agent/user） |
| 线程配置 | `config={"configurable":{"thread_id":...}}` | 用不同 thread 验证跨会话可见性 |

本仓库示例 `s07_memory_session.py` 采用官方推荐思路：  
`InMemoryStore + CompositeBackend + /memories/` 路由来演示跨线程读取。

## 最小实践

以下为**教学摘录**，与 [`agents/s07_memory_session.py`](../../agents/s07_memory_session.py) 一致（省略 `sys.path`、预置 `store.put` 的完整字符串，仅保留「装配 + 两次 thread」骨架）。

```python
from deepagents import create_deep_agent
from deepagents.backends import CompositeBackend, StateBackend, StoreBackend
from deepagents.backends.utils import create_file_data
from langchain_core.utils.uuid import uuid7
from langgraph.store.memory import InMemoryStore

from agents._util import default_model, require_model_env

require_model_env()

namespace = ("learn-deep-agents-demo",)
store = InMemoryStore()
store.put(
    namespace,
    "/memories/preferences.md",
    create_file_data("## Response style\n- Default: keep answers under 60 words.\n"),
)

# 装配最小 agent：模型 + 工具/子代理 + 策略。
agent = create_deep_agent(
    model=default_model(),
    memory=["/memories/preferences.md"],
    backend=lambda rt: CompositeBackend(
        default=StateBackend(rt),
        routes={
            "/memories/": StoreBackend(rt, namespace=lambda _rt: namespace),
        },
    ),
    store=store,
)

# 第一次会话：更新记忆。
cfg1 = {"configurable": {"thread_id": str(uuid7())}}
agent.invoke(
    {
        "messages": [
            {
                "role": "user",
                "content": (
                    "Update /memories/preferences.md: prefer detailed explanations with code blocks. "
                    "Use the built-in file edit tools."
                ),
            }
        ]
    },
    config=cfg1,
)

# 第二次会话：跨 thread 验证记忆读取。
cfg2 = {"configurable": {"thread_id": str(uuid7())}}
# 通过 messages 触发一次完整执行回合。
result = agent.invoke(
    {
        "messages": [
            {
                "role": "user",
                "content": "Read your memory: how should you format answers from now on?",
            }
        ]
    },
    config=cfg2,
)
# 读取最后一条消息作为当前回合输出。
print(result["messages"][-1].content)
```

### Step 1：运行示例

```bash
python agents/s07_memory_session.py
```

**完整脚本**（含 `create_file_data` 多行预置文本）：[`agents/s07_memory_session.py`](../../agents/s07_memory_session.py)

### Step 2：理解示例动作顺序

脚本做了三件事：

1. 先往 `/memories/preferences.md` 预置初始偏好；
2. 用 `thread_id A` 让代理更新记忆；
3. 用 `thread_id B` 询问偏好，验证跨线程读取是否生效。

### Step 3：做一个最小改造实验

把 `namespace` 改为不同值，再跑一遍，观察记忆是否还共享。  
你会直观看到“作用域设计”对行为的影响。

## 回接主循环

长期记忆影响循环的方式通常是：

1. 在模型调用前，把相关记忆注入可见上下文；
2. 在任务进行中，按策略更新记忆文件；
3. 下一次会话开始时，新的记忆再被加载。

所以 s07 把“一次会话内聪明”扩展成“跨会话持续一致”。

## 常见误区

1. **把整段对话无筛选写成记忆。**  
   纠正：记忆要精炼、可复用、可删除，避免噪声与泄露。

2. **不区分 agent/user 作用域。**  
   纠正：作用域是长期记忆的第一设计参数，不是后补项。

3. **记忆文件可随意改格式。**  
   纠正：建议稳定格式并版本化，避免升级后漂移。

4. **把记忆当事实真相。**  
   纠正：记忆是“可更新的工作知识”，应允许修正与淘汰。

## 官方延伸阅读

- [Memory](https://docs.langchain.com/oss/python/deepagents/memory)
- [Deep Agents overview](https://docs.langchain.com/deepagents)
- [Backends](https://docs.langchain.com/oss/python/deepagents/backends)

## 与下一章（s08）的差异

| s07 | s08 |
|-----|-----|
| 跨会话保存稳定偏好/知识 | 同一会话内改写系统提示、工具与行为策略 |

## 工程补充：长期记忆生命周期

```text
提炼可复用事实
    |
    v
写入作用域与命名空间
    |
    v
后续会话检索
    |
    v
冲突时更新或淘汰
```

## 配置落点速记

- 先定义记忆作用域（user / agent / tenant）再落存储实现。
- 记忆条目应具备可审计字段（来源、时间、版本）。
- 记忆写入策略要有门槛，避免把临时噪声永久化。

## 生产建议与下一章衔接

- 对高风险领域启用“记忆变更评审”机制，降低错误长期传播。
- 进入 `s08` 时，把记忆读取规则与 prompt/tool 策略一起设计。
