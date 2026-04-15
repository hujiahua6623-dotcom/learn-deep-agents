import type { LabScript } from "@/lib/types";

export const s03Lab: LabScript = {
  chapterId: "s03",
  title: "最小 Deep Agent：教学剧本",
  steps: [
    {
      id: "s03-1",
      title: "目标：跑通 create_deep_agent → invoke",
      bodyMd:
        "本章工程目标是建立**最小可回归基线**：你能重复运行同一段代码，并稳定得到一次 `invoke` 的输入输出形状。下面的卡片只是教学示意，不是真实模型 trace。",
      callout: "真实运行请在本机执行：python agents/s03_minimal_agent.py",
    },
    {
      id: "s03-2",
      title: "用户消息进入 harness",
      asciiDiagram: String.raw`
┌──────────────┐      ┌─────────────────────┐
│  User text   │ ──▶  │  Deep agent harness │
└──────────────┘      └─────────────────────┘
`,
      bodyMd:
        "把用户输入看成进入 harness 的**唯一入口**。harness 负责组织模型、工具与状态；你的业务逻辑应尽量落在工具与提示策略上，而不是绕开 harness。",
    },
    {
      id: "s03-3",
      title: "模型规划一次回复（示意）",
      bodyMd:
        "模型可能会先给出自然语言计划，再决定是否调用工具。教学上把它记为**一次决策节拍**：观察「说了什么」与「接下来要做什么」是否一致。",
      codeRef: {
        filename: "agents/s03_minimal_agent.py",
        snippet: "agent = create_deep_agent(\n    model=model,\n    tools=[tool],\n)",
      },
    },
    {
      id: "s03-4",
      title: "工具调用（示意卡片）",
      asciiDiagram: String.raw`
┌──────────────────────────────┐
│ tool: tavily_search          │
│ args: {"query": "..."}       │
└──────────────────────────────┘
`,
      bodyMd:
        "工具调用是结构化的：包含**工具名**与**参数对象**。排错时优先核对参数形状与权限，而不是先怀疑模型「变笨」。",
    },
    {
      id: "s03-5",
      title: "工具结果回到 harness",
      bodyMd:
        "工具返回会进入后续上下文。把它们理解为**可审计的中间产物**：你可以用日志/trace 对照每一步输入输出，建立调试习惯。",
    },
    {
      id: "s03-6",
      title: "助手最终回复（示意）",
      bodyMd:
        "当 harness 判断任务可以收束时，你会得到最终回答。把它与前面的工具结果对照，检查**是否引用事实**、**是否越权承诺**。完成本剧本后，回到「学习」Tab 阅读正文中的回归清单。",
      callout: "演练为 scripted UI；与真实 LangSmith trace 可能不一致。",
    },
  ],
};
