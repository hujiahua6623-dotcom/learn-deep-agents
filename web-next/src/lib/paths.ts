import { join } from "node:path";

/** Monorepo root (parent of web-next). */
export function repoRootFromWebNext(): string {
  return join(process.cwd(), "..");
}
