"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import type { ChapterMeta, DocsBridgeNav } from "@/lib/types";

import { STAGE_ORDER, chaptersByStage, stageLabel } from "@/lib/stage";

type Props = {
  chapter: ChapterMeta;
  chapters: ChapterMeta[];
  bridgesNav: DocsBridgeNav[];
  activeDocPath: string;
  activeDocTitle: string;
  learnHtml: string;
  tabBar: ReactNode;
};

function bridgeById(bridges: DocsBridgeNav[], id: string): DocsBridgeNav | undefined {
  return bridges.find((b) => b.id === id);
}

export function LearnDocLayout({
  chapter,
  chapters,
  bridgesNav,
  activeDocPath,
  activeDocTitle,
  learnHtml,
  tabBar,
}: Props) {
  const pathname = usePathname();
  const bridgeMain = bridgesNav.filter((b) => b.group === "桥接文档");
  const bridgeAux = bridgesNav.filter((b) => b.group === "辅助文档");
  const byStage = chaptersByStage(chapters);

  function learnHrefForDoc(docPath: string): string {
    const q = new URLSearchParams();
    q.set("tab", "learn");
    if (docPath !== chapter.docPath) q.set("doc", docPath);
    return `${pathname}?${q.toString()}`;
  }

  function isActiveDoc(docPath: string): boolean {
    return docPath === activeDocPath;
  }

  const s00 = bridgeById(bridgeMain, "s00");
  const s00d = bridgeById(bridgeMain, "s00d");

  return (
    <div className="docs-layout flex flex-col gap-6 lg:flex-row lg:items-start">
      <aside className="docs-sidebar w-full shrink-0 border border-zinc-200 bg-zinc-50/80 lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:w-[292px] lg:overflow-y-auto lg:rounded-xl lg:p-3">
        <p className="px-2 pb-2 text-xs font-medium uppercase tracking-wide text-zinc-500">学习导航</p>

        {bridgeMain.length > 0 ? (
          <section className="mb-4">
            <div className="nav-subtitle px-2 py-1.5 text-xs font-semibold text-zinc-600">桥接文档</div>
            <nav className="flex flex-col gap-0.5">
              {bridgeMain.map((b) => (
                <Link
                  key={b.id}
                  href={learnHrefForDoc(b.docPath)}
                  scroll={false}
                  className={`rounded-md px-2 py-1.5 text-sm transition ${
                    isActiveDoc(b.docPath)
                      ? "bg-sky-100 font-medium text-sky-900"
                      : "text-zinc-700 hover:bg-zinc-200/80 hover:text-zinc-900"
                  }`}
                >
                  {b.title}
                </Link>
              ))}
            </nav>
          </section>
        ) : null}

        {STAGE_ORDER.map((st) => {
          const list = byStage[st];
          if (!list.length) return null;
          const isCurrentStage = chapter.stage === st;
          return (
            <section key={st} className="mb-4">
              <div className="nav-subtitle px-2 py-1.5 text-xs font-semibold text-zinc-600">{stageLabel(st)}</div>
              {isCurrentStage && (s00 || s00d) ? (
                <p className="mb-2 px-2 text-xs leading-relaxed text-zinc-500">
                  阅读本阶段正文前，建议先对照
                  {s00 ? (
                    <Link href={learnHrefForDoc(s00.docPath)} className="text-sky-700 underline-offset-2 hover:underline" scroll={false}>
                      {s00.title}
                    </Link>
                  ) : null}
                  {s00 && s00d ? "、" : null}
                  {s00d ? (
                    <Link href={learnHrefForDoc(s00d.docPath)} className="text-sky-700 underline-offset-2 hover:underline" scroll={false}>
                      {s00d.title}
                    </Link>
                  ) : null}
                  （全局路线图）。
                </p>
              ) : null}
              <nav className="flex flex-col gap-0.5">
                {list.map((ch) => {
                  const activeChapter = ch.id === chapter.id;
                  const active = activeChapter && isActiveDoc(ch.docPath);
                  return (
                    <Link
                      key={ch.id}
                      href={`/zh/chapters/${ch.id}?tab=learn`}
                      scroll={false}
                      className={`rounded-md px-2 py-1.5 text-sm transition ${
                        active
                          ? "bg-sky-100 font-medium text-sky-900"
                          : activeChapter
                            ? "bg-zinc-200/90 text-zinc-900"
                            : "text-zinc-700 hover:bg-zinc-200/80 hover:text-zinc-900"
                      }`}
                    >
                      <span className="font-mono text-xs text-zinc-500">{ch.id}</span> {ch.title}
                    </Link>
                  );
                })}
              </nav>
            </section>
          );
        })}

        {bridgeAux.length > 0 ? (
          <section className="mb-1">
            <div className="nav-subtitle px-2 py-1.5 text-xs font-semibold text-zinc-600">辅助文档</div>
            <nav className="flex flex-col gap-0.5">
              {bridgeAux.map((b) => (
                <Link
                  key={b.id}
                  href={learnHrefForDoc(b.docPath)}
                  scroll={false}
                  className={`rounded-md px-2 py-1.5 text-sm transition ${
                    isActiveDoc(b.docPath)
                      ? "bg-sky-100 font-medium text-sky-900"
                      : "text-zinc-700 hover:bg-zinc-200/80 hover:text-zinc-900"
                  }`}
                >
                  {b.title}
                </Link>
              ))}
            </nav>
          </section>
        ) : null}
      </aside>

      <div className="docs-main min-w-0 flex-1">
        <header className="mb-4 rounded-xl border border-zinc-200 bg-white px-4 py-3 shadow-sm">
          <div className="mb-3">{tabBar}</div>
          <p className="font-mono text-xs text-zinc-500">{activeDocPath}</p>
          <h2 className="mt-1 text-xl font-semibold text-zinc-900">{activeDocTitle}</h2>
          {activeDocPath !== chapter.docPath ? (
            <p className="mt-2 text-xs text-zinc-500">
              你在章节 <span className="font-mono text-zinc-700">{chapter.id}</span> 内阅读参考文档；返回本章正文请点侧栏{" "}
              <Link href={learnHrefForDoc(chapter.docPath)} className="text-sky-700 underline-offset-2 hover:underline" scroll={false}>
                本章学习
              </Link>
              。
            </p>
          ) : null}
        </header>
        <article className="learn-html rounded-xl border border-zinc-200 bg-white p-6 shadow-sm" dangerouslySetInnerHTML={{ __html: learnHtml }} />
      </div>
    </div>
  );
}
