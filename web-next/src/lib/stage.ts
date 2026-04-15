export const STAGE_ORDER = ["A", "B", "C", "D"] as const;

export type StageId = (typeof STAGE_ORDER)[number];

export function stageLabel(stage: string): string {
  return (
    {
      A: "阶段 A — 入门基线",
      B: "阶段 B — 核心机制",
      C: "阶段 C — 工程化",
      D: "阶段 D — 应用与选型",
    } as Record<string, string>
  )[stage] || `阶段 ${stage}`;
}

export function chaptersByStage<T extends { stage: string }>(chapters: T[]): Record<StageId, T[]> {
  const by: Record<StageId, T[]> = { A: [], B: [], C: [], D: [] };
  for (const c of chapters) {
    const st = c.stage as StageId;
    if (st in by) by[st].push(c);
  }
  return by;
}
