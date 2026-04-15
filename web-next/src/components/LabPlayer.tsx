"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";

import type { LabScript } from "@/lib/types";

type Props = { lab: LabScript };

export function LabPlayer({ lab }: Props) {
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const step = lab.steps[idx]!;
  const last = lab.steps.length - 1;

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setIdx((i) => (i >= last ? 0 : i + 1));
    }, 2800);
    return () => window.clearInterval(id);
  }, [playing, last]);

  function reset() {
    setPlaying(false);
    setIdx(0);
  }

  function stepForward() {
    setIdx((i) => Math.min(last, i + 1));
  }

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
        <p className="font-medium text-amber-900">教学剧本（scripted UI）</p>
        <p className="mt-1 text-amber-900/90">
          本演练不调用真实 LLM，也不等价于 LangSmith trace。请对照仓库{" "}
          <code className="rounded border border-amber-200 bg-white px-1 py-0.5 font-mono text-xs text-amber-950">agents/</code>{" "}
          中的可运行示例理解差异。
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
        <div className="min-h-[280px] rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
          <AnimatePresence mode="wait">
            <motion.article
              key={step.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="space-y-4"
            >
              <header>
                <p className="text-xs font-mono text-zinc-500">{step.id}</p>
                <h2 className="text-xl font-semibold text-zinc-900">{step.title}</h2>
              </header>
              {step.asciiDiagram ? (
                <pre className="overflow-x-auto rounded-lg border border-zinc-200 bg-zinc-50 p-4 font-mono text-xs leading-relaxed text-zinc-800">
                  {step.asciiDiagram.trimEnd()}
                </pre>
              ) : null}
              {step.bodyMd ? (
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-700">{step.bodyMd}</p>
              ) : null}
              {step.codeRef ? (
                <div className="rounded-lg border border-zinc-200 bg-zinc-50">
                  <div className="border-b border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-600">
                    {step.codeRef.filename}
                  </div>
                  <pre className="overflow-x-auto p-4 font-mono text-xs text-sky-900">{step.codeRef.snippet}</pre>
                </div>
              ) : null}
              {step.callout ? (
                <div className="rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-950">
                  {step.callout}
                </div>
              ) : null}
            </motion.article>
          </AnimatePresence>
        </div>

        <aside className="space-y-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">示意卡片</p>
          <div className="space-y-3 text-sm">
            <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3">
              <p className="text-xs text-zinc-500">User</p>
              <p className="mt-1 text-zinc-800">请用工具帮我确认一个事实性问题（示意）。</p>
            </div>
            <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3">
              <p className="text-xs text-zinc-500">Assistant</p>
              <p className="mt-1 text-zinc-800">我会先判断是否必须调用工具，再给出可核对步骤（示意）。</p>
            </div>
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3">
              <p className="text-xs text-emerald-800">Tool（示意）</p>
              <p className="mt-1 font-mono text-xs text-emerald-950">{"{ name, args }"}</p>
            </div>
          </div>
        </aside>
      </div>

      <div className="flex flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={reset}
            className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-800 shadow-sm hover:border-zinc-400 hover:bg-zinc-50"
          >
            重置
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              stepForward();
            }}
            disabled={idx >= last}
            className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-800 shadow-sm hover:border-zinc-400 hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            下一步
          </button>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="rounded-lg border border-sky-300 bg-sky-50 px-4 py-2 text-sm font-medium text-sky-900 shadow-sm hover:border-sky-400 hover:bg-sky-100"
          >
            {playing ? "暂停播放" : "播放"}
          </button>
        </div>
        <div className="flex items-center gap-1.5">
          {lab.steps.map((s, i) => (
            <button
              key={s.id}
              type="button"
              aria-label={`go to ${s.id}`}
              onClick={() => {
                setPlaying(false);
                setIdx(i);
              }}
              className={`h-2.5 w-2.5 rounded-full transition ${i === idx ? "bg-sky-600" : "bg-zinc-300 hover:bg-zinc-400"}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
