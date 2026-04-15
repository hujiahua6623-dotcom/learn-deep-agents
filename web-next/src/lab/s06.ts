import type { LabScript } from "@/lib/types";

export const s06Lab: LabScript = {
  chapterId: "s06",
  title: "子代理：隔离上下文（教学剧本）",
  steps: [
    {
      id: "s06-1",
      title: "为什么需要子代理",
      bodyMd:
        "子代理的核心价值是**上下文隔离**：把子任务的 scratchpad、工具面与失败模式隔离开，避免主对话历史被无限拉长。",
      callout: "真实运行：python agents/s06_subagent_delegate.py（可选 Tavily）",
    },
    {
      id: "s06-2",
      title: "主代理发起委托（示意）",
      asciiDiagram: String.raw`
┌────────────┐     delegate      ┌───────────────┐
│ Main agent │ ───────────────▶  │ Subagent task │
└────────────┘                   └───────────────┘
`,
      bodyMd:
        "委托应当携带**明确目标**与**边界**（能做什么/不能做什么）。边界越清晰，子代理越不容易把主任务带偏。",
    },
    {
      id: "s06-3",
      title: "子代理在隔离上下文中推理",
      bodyMd:
        "子代理的中间步骤默认不应直接污染主线程的用户可见历史；回传时应做**压缩与摘要**，只把结论与必要证据交给主代理。",
    },
    {
      id: "s06-4",
      title: "回传与收敛",
      bodyMd:
        "主代理拿到子结果后，应进行**一致性检查**（是否回答问题、是否引用来源、是否需要二次验证）。这也是治理子代理工具面的好时机：避免主代理工具集与子代理工具集无约束叠加。",
      callout: "本剧本不调用真实子代理运行时；仅帮助建立心智模型。",
    },
  ],
};
