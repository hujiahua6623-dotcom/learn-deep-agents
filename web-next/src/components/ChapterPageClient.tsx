"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo } from "react";

import type { ChapterMeta, DocsBridgeNav, LabScript } from "@/lib/types";

import { LabPlayer } from "@/components/LabPlayer";
import { LearnDocLayout } from "@/components/LearnDocLayout";

type Tab = "learn" | "source" | "lab";

const STORAGE_KEY = "lda:lastChapterId";

function normalizeTab(raw: string | null, sourceHtml: string | null, lab: LabScript | null): Tab {
  if (raw === "source" && sourceHtml) return "source";
  if (raw === "lab" && lab) return "lab";
  return "learn";
}

type Props = {
  chapter: ChapterMeta;
  chapters: ChapterMeta[];
  bridgesNav: DocsBridgeNav[];
  activeDocPath: string;
  activeDocTitle: string;
  learnHtml: string;
  sourceHtml: string | null;
  agentFilename: string | null;
  lab: LabScript | null;
};

export default function ChapterPageClient({
  chapter,
  chapters,
  bridgesNav,
  activeDocPath,
  activeDocTitle,
  learnHtml,
  sourceHtml,
  agentFilename,
  lab,
}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const rawTab = searchParams.get("tab");
  const tab = useMemo(() => normalizeTab(rawTab, sourceHtml, lab), [rawTab, sourceHtml, lab]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, chapter.id);
  }, [chapter.id]);

  function selectTab(next: Tab) {
    if (next === "lab" && !lab) return;
    if (next === "source" && !sourceHtml) return;
    const p = new URLSearchParams();
    p.set("tab", next);
    const d = searchParams.get("doc");
    if (d && d !== chapter.docPath && !d.includes("..") && d.startsWith("docs/zh/")) {
      p.set("doc", d);
    }
    router.replace(`${pathname}?${p.toString()}`, { scroll: false });
  }

  const tabButtons = (
    <div role="tablist" aria-label="章节视图" className="flex flex-wrap gap-2">
      {(
        [
          ["learn", "学习"],
          ["source", "源码"],
          ["lab", "演练"],
        ] as const
      ).map(([key, label]) => {
        const disabled = (key === "lab" && !lab) || (key === "source" && !sourceHtml);
        const active = tab === key;
        return (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={active}
            disabled={disabled}
            onClick={() => selectTab(key)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              active
                ? "bg-zinc-900 text-white shadow-sm"
                : "border border-zinc-300 bg-white text-zinc-700 hover:border-zinc-400 hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40"
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-6 flex flex-col gap-3">
        <Link href="/zh/chapters" className="text-sm text-zinc-600 hover:text-zinc-900">
          ← 学习入口
        </Link>
        <p className="font-mono text-xs text-zinc-500">{chapter.id}</p>
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-900">{chapter.title}</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-zinc-600">{chapter.summary}</p>
      </div>

      {tab === "learn" ? (
        <LearnDocLayout
          chapter={chapter}
          chapters={chapters}
          bridgesNav={bridgesNav}
          activeDocPath={activeDocPath}
          activeDocTitle={activeDocTitle}
          learnHtml={learnHtml}
          tabBar={tabButtons}
        />
      ) : null}

      {tab === "source" && sourceHtml ? (
        <section className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
          <div className="mb-3 border-b border-zinc-200 pb-3">{tabButtons}</div>
          <div className="overflow-hidden rounded-lg border border-zinc-200 bg-zinc-900 shadow-md">
            <div className="flex items-center gap-3 border-b border-zinc-700 bg-zinc-800 px-4 py-2">
              <span className="flex gap-1.5">
                <span className="h-3 w-3 rounded-full bg-red-400" />
                <span className="h-3 w-3 rounded-full bg-amber-400" />
                <span className="h-3 w-3 rounded-full bg-emerald-500" />
              </span>
              <span className="font-mono text-xs text-zinc-300">{agentFilename ?? "source.py"}</span>
            </div>
            <div
              className="learn-html max-h-[75vh] overflow-auto border-t border-zinc-700 bg-zinc-900 p-4 font-mono text-sm"
              dangerouslySetInnerHTML={{ __html: sourceHtml }}
            />
          </div>
        </section>
      ) : null}

      {tab === "source" && !sourceHtml ? (
        <section className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
          <div className="mb-3 border-b border-zinc-200 pb-3">{tabButtons}</div>
          <p className="text-sm text-zinc-600">
            本章没有对齐的 <code className="font-mono text-zinc-800">agents/</code> 示例文件。
          </p>
        </section>
      ) : null}

      {tab === "lab" && lab ? (
        <section className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
          <div className="mb-3 border-b border-zinc-200 pb-3">{tabButtons}</div>
          <LabPlayer lab={lab} />
        </section>
      ) : null}

      {tab === "lab" && !lab ? (
        <section className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
          <div className="mb-3 border-b border-zinc-200 pb-3">{tabButtons}</div>
          <p className="text-sm text-zinc-600">本章暂未提供演练剧本（可先完成 s03 / s06）。</p>
        </section>
      ) : null}
    </main>
  );
}
