"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

type Props = {
  chapterIds: string[];
};

const STORAGE_KEY = "lda:lastChapterId";

export function ChaptersEntryRedirect({ chapterIds }: Props) {
  const router = useRouter();

  useEffect(() => {
    const fallback = chapterIds[0] ?? "s01";
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const target = raw && chapterIds.includes(raw) ? raw : fallback;
    router.replace(`/zh/chapters/${target}?tab=learn`);
  }, [chapterIds, router]);

  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <p className="text-sm text-zinc-600">正在进入最近学习章节...</p>
    </main>
  );
}
