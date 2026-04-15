# s09：Backends 与沙箱执行

**章节 ID**：`s09` | **阶段**：C | **前置**：s08 | **对应示例（Phase 2）**：`agents/s09_backend_local_only.py`

> 预计用时：30-45 分钟
> 完成标准：能用 3-5 句话说清本章新增机制、配置落点，并完成本章最小实践。


## 本章解决什么问题

回答一个工程化关键问题：  
代理“执行工具动作”到底发生在什么环境里？这个环境是否可信、可隔离、可控？

s09 的核心价值是建立后端选择意识：

- 开发时怎样快速验证；
- 生产时怎样避免把主机暴露给代理；
- 何时该用本地后端，何时必须上沙箱。

## 核心概念

### 1) Backend 是执行地，不是语法装饰

`backend` 参数决定文件读写、命令执行等动作实际落在哪里：

- 状态内虚拟文件系统；
- 本地文件系统；
- 持久化存储；
- 沙箱执行环境。

这会直接影响安全性、可重复性、调试方式和成本。

### 2) “能跑”与“可上线”是两套标准

- 本地后端通常开发体验好，但风险面大；
- 沙箱后端隔离更强，但配置更复杂、成本更高。

你要避免把“本地验证成功”误当“生产默认可用”。

### 3) 最小权限原则

后端选择和权限策略是联动的：

- 高权限后端（如本地 shell）必须配更严格审批和边界；
- 低权限后端可降低误操作伤害半径。

## 状态与配置

| 类别 | 落点 | 本章关注点 |
|------|------|------------|
| 后端参数 | `create_deep_agent(backend=...)` | 先理解不同 backend 语义，再选型 |
| 文件根目录 | 如 `FilesystemBackend(root_dir=...)` | 控制代理可见文件范围 |
| 虚拟模式 | `virtual_mode=True` | 降低直接污染宿主文件风险 |
| 凭据与密钥 | 环境变量/外部注入 | 不把敏感 token 暴露给不可信执行环境 |

本仓库示例使用 `FilesystemBackend + 临时目录 + virtual_mode=True`，先做安全基线演示。

## 最小实践

以下为**教学摘录**，与 [`agents/s09_backend_local_only.py`](../../agents/s09_backend_local_only.py) 一致（省略 `sys.path`）。

```python
import tempfile
from pathlib import Path

from deepagents import create_deep_agent
from deepagents.backends import FilesystemBackend
from agents._util import default_model, require_model_env

require_model_env()

root = Path(tempfile.mkdtemp(prefix="deepagents-fs-"))
backend = FilesystemBackend(root_dir=str(root), virtual_mode=True)

# 装配最小 agent：模型 + 工具/子代理 + 策略。
agent = create_deep_agent(
    model=default_model(),
    tools=[],
    backend=backend,
    system_prompt=(
        f"You may use file tools under the virtual root mapped to {root}. "
        "Create /notes/hello.txt with one line 'hello from s09' using write_file, "
        "then read it back and print the line."
    ),
)
# 通过 messages 触发一次完整执行回合。
result = agent.invoke(
    {"messages": [{"role": "user", "content": "Set up the hello file as instructed."}]}
)
# 读取最后一条消息作为当前回合输出。
print(result["messages"][-1].content)
print("(temp dir — safe to delete after review)", root)
```

### Step 1：运行本地最小示例

```bash
python agents/s09_backend_local_only.py
```

**完整脚本**：[`agents/s09_backend_local_only.py`](../../agents/s09_backend_local_only.py)

它会：

1. 创建一个临时目录；
2. 用 `FilesystemBackend(root_dir=<temp>, virtual_mode=True)` 启动代理；
3. 指导代理在受限工作区里写/读文件；
4. 打印临时目录路径供你检查。

### Step 2：确认“边界是否生效”

你应验证：

- 代理操作发生在临时目录；
- 输出可复现；
- 没有把工作区直接扩展到整个宿主系统。

### Step 3：再读官方后端与沙箱文档

这时再看官方材料，概念会更落地：

- [Backends](https://docs.langchain.com/oss/python/deepagents/backends)
- [Sandboxes](https://docs.langchain.com/oss/python/deepagents/sandboxes)

## 回接主循环

后端不改变循环拓扑，但改变“工具执行阶段”的物理环境：

1. 模型决定调用工具；
2. 工具在指定 backend 中执行；
3. 成功或失败结果写回消息；
4. 模型据此继续。

因此 s09 是“执行现实层”的章节：  
同一条循环，在不同 backend 上可能出现完全不同的失败模式（权限拒绝、路径不可达、超时等）。

## 常见误区

1. **把本地无限制后端当默认方案。**  
   纠正：本地后端适合开发验证，不等于生产安全默认。

2. **直接让代理访问整个项目或家目录。**  
   纠正：应先收缩 root，再按需放开。

3. **把密钥写进沙箱可见文件。**  
   纠正：敏感凭据应在外部工具层或运行平台侧注入。

4. **不结合人审就开放高风险工具。**  
   纠正：后端与 s10 审批机制必须联动设计。

## 官方延伸阅读

- [Backends](https://docs.langchain.com/oss/python/deepagents/backends)
- [Sandboxes](https://docs.langchain.com/oss/python/deepagents/sandboxes)
- [Customization](https://docs.langchain.com/oss/python/deepagents/customization)

## 与下一章（s10）的差异

| s09 | s10 |
|-----|-----|
| 选择与约束执行环境（在哪里执行） | 对敏感动作做权限策略与人审决策（是否允许执行） |

## 工程补充：执行环境决策流

```text
待执行工具动作
    |
    v
风险分级
    |
    v
选择 backend 或 sandbox
    |
    v
执行并回传结果
    |
    v
记录审计与异常
```

## 配置落点速记

- Backend 选择至少考虑：权限范围、网络能力、文件访问边界。
- 沙箱策略要与 root_dir、凭据注入策略一起定义。
- 错误处理要区分“业务失败”和“执行环境失败”。

## 生产建议与下一章衔接

- 先定义默认拒绝策略，再逐项放开可信工具。
- 进入 `s10` 时，将 backend 风险分级直接映射到审批规则。
