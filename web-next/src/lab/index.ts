import type { LabScript } from "@/lib/types";

import { s03Lab } from "@/lab/s03";
import { s06Lab } from "@/lab/s06";

const labs: Record<string, LabScript> = {
  s03: s03Lab,
  s06: s06Lab,
};

export function getLabByChapterId(id: string): LabScript | null {
  return labs[id] ?? null;
}
