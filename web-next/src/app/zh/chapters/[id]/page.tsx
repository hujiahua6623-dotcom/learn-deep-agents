import { notFound } from "next/navigation";
import { dirname, normalize } from "node:path";
import { Suspense } from "react";

import ChapterPageClient from "@/components/ChapterPageClient";
import {
  bridgesNavFromBundle,
  learnDocTitle,
  pickAgentForChapter,
  readChaptersMeta,
  readDocsBundle,
  readVersions,
  resolveLearnMarkdown,
} from "@/lib/data";
import { markdownToHtml, pythonFenceToHtml } from "@/lib/markdown";
import { getLabByChapterId } from "@/lab";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string; doc?: string }>;
};

function rewriteLearnMarkdownLinks(markdown: string, chapterId: string, activeDocPath: string): string {
  const baseDir = dirname(activeDocPath);
  return markdown.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_full, label: string, hrefRaw: string) => {
    const href = hrefRaw.trim();
    if (!href || href.startsWith("#")) return `[${label}](${hrefRaw})`;
    if (/^(https?:)?\/\//i.test(href) || href.startsWith("mailto:")) return `[${label}](${hrefRaw})`;

    let pathPart = href;
    let hash = "";
    const hashIdx = href.indexOf("#");
    if (hashIdx >= 0) {
      pathPart = href.slice(0, hashIdx);
      hash = href.slice(hashIdx);
    }

    if (!pathPart.endsWith(".md")) return `[${label}](${hrefRaw})`;

    const absDocPath = pathPart.startsWith("docs/zh/")
      ? normalize(pathPart)
      : normalize(`${baseDir}/${pathPart}`);

    if (!absDocPath.startsWith("docs/zh/")) return `[${label}](${hrefRaw})`;

    const q = new URLSearchParams();
    q.set("tab", "learn");
    q.set("doc", absDocPath);
    const rewritten = `/zh/chapters/${chapterId}?${q.toString()}${hash}`;
    return `[${label}](${rewritten})`;
  });
}

export default async function ChapterPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { doc: docParam } = await searchParams;
  const chapters = await readChaptersMeta();
  const chapter = chapters.find((c) => c.id === id);
  if (!chapter) notFound();

  const [docs, versions] = await Promise.all([readDocsBundle(), readVersions()]);
  const { markdown, activeDocPath } = resolveLearnMarkdown(docs, chapter, docParam);
  const rewrittenMarkdown = rewriteLearnMarkdownLinks(markdown, chapter.id, activeDocPath);
  const learnHtml = await markdownToHtml(rewrittenMarkdown || "_暂无抽取内容，请先运行 `npm run extract`。_\n");
  const activeDocTitle = learnDocTitle(docs, chapter, activeDocPath);
  const bridgesNav = bridgesNavFromBundle(docs);

  const agent = pickAgentForChapter(chapter, versions.agents);
  const sourceHtml = agent ? await pythonFenceToHtml(agent.source) : null;

  const lab = getLabByChapterId(id);

  return (
    <>
      <div className="border-b border-zinc-200 bg-zinc-100/90 px-4 py-2 text-center text-xs text-zinc-600">
        推荐教学站（Next）：学习 / 源码 / 演练三视图。轻量文档站（Vite）仍在仓库根目录的{" "}
        <code className="font-mono text-zinc-800">web/</code> 中维护。
      </div>
      <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-10 text-sm text-zinc-500">加载章节视图…</div>}>
        <ChapterPageClient
          chapter={chapter}
          chapters={chapters}
          bridgesNav={bridgesNav}
          activeDocPath={activeDocPath}
          activeDocTitle={activeDocTitle}
          learnHtml={learnHtml}
          sourceHtml={sourceHtml}
          agentFilename={agent?.filename ?? null}
          lab={lab}
        />
      </Suspense>
    </>
  );
}
