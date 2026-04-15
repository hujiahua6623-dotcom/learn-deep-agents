import { readFile } from "node:fs/promises";
import { join } from "node:path";

import type { AgentVersion, ChapterMeta, DocsFile, VersionsFile } from "@/lib/types";

import { repoRootFromWebNext } from "@/lib/paths";

const emptyVersions: VersionsFile = { generatedAt: "", agents: [] };
const emptyDocs: DocsFile = { generatedAt: "", locale: "zh", chapters: {}, bridges: [] };

export async function readChaptersMeta(): Promise<ChapterMeta[]> {
  const path = join(repoRootFromWebNext(), "web", "data", "chapters.json");
  const raw = await readFile(path, "utf-8");
  return JSON.parse(raw) as ChapterMeta[];
}

export async function readVersions(): Promise<VersionsFile> {
  try {
    const path = join(process.cwd(), "src", "data", "generated", "versions.json");
    const raw = await readFile(path, "utf-8");
    return JSON.parse(raw) as VersionsFile;
  } catch {
    return emptyVersions;
  }
}

export async function readDocsBundle(): Promise<DocsFile> {
  try {
    const path = join(process.cwd(), "src", "data", "generated", "docs.json");
    const raw = await readFile(path, "utf-8");
    const parsed = JSON.parse(raw) as DocsFile;
    if (!parsed.bridges) parsed.bridges = [];
    return parsed;
  } catch {
    return emptyDocs;
  }
}

export function pickAgentForChapter(
  chapter: ChapterMeta,
  agents: AgentVersion[],
): AgentVersion | null {
  if (chapter.agentExample) {
    const fn = chapter.agentExample.replace(/^agents\//, "");
    const hit = agents.find((a) => a.filename === fn);
    if (hit) return hit;
  }
  return agents.find((a) => a.id === chapter.id) ?? null;
}

/** Reject traversal / odd paths */
function isSafeDocPath(p: string): boolean {
  if (!p || p.includes("..") || p.includes("\0")) return false;
  if (!p.startsWith("docs/zh/")) return false;
  return true;
}

/** Allowed learn targets: current chapter doc, any chapter doc in bundle, any bridge doc */
export function isAllowedLearnDocPath(docs: DocsFile, chapter: ChapterMeta, path: string): boolean {
  if (!isSafeDocPath(path)) return false;
  if (path === chapter.docPath) return true;
  if (docs.bridges?.some((b) => b.docPath === path)) return true;
  return Object.values(docs.chapters).some((c) => c.docPath === path);
}

function safeDecodeURIComponent(s: string): string {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

export function resolveLearnMarkdown(
  docs: DocsFile,
  chapter: ChapterMeta,
  requestedDocPath: string | null | undefined,
): { markdown: string; activeDocPath: string } {
  const fallback = chapter.docPath;
  const raw =
    requestedDocPath && requestedDocPath.length > 0 ? safeDecodeURIComponent(requestedDocPath) : fallback;
  const target = isAllowedLearnDocPath(docs, chapter, raw) ? raw : fallback;

  if (target === chapter.docPath) {
    return { markdown: docs.chapters[chapter.id]?.markdown ?? "", activeDocPath: target };
  }
  const bridge = docs.bridges?.find((b) => b.docPath === target);
  if (bridge) return { markdown: bridge.markdown, activeDocPath: target };
  const other = Object.values(docs.chapters).find((c) => c.docPath === target);
  if (other) return { markdown: other.markdown, activeDocPath: target };
  return { markdown: docs.chapters[chapter.id]?.markdown ?? "", activeDocPath: fallback };
}

export function learnDocTitle(
  docs: DocsFile,
  chapter: ChapterMeta,
  activeDocPath: string,
): string {
  if (activeDocPath === chapter.docPath) return chapter.title;
  const b = docs.bridges?.find((x) => x.docPath === activeDocPath);
  if (b) return b.title;
  const c = Object.values(docs.chapters).find((x) => x.docPath === activeDocPath);
  if (c) return c.title;
  return chapter.title;
}

export function bridgesNavFromBundle(docs: DocsFile) {
  return (docs.bridges ?? []).map(({ id, title, docPath, group }) => ({ id, title, docPath, group }));
}
