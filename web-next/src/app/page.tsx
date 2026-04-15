"use client";

import { useRouter } from "next/navigation";
import { useMemo } from "react";

type Dot = {
  left: string;
  top: string;
  delay: string;
  duration: string;
  size: number;
};

function buildDots(count: number): Dot[] {
  return Array.from({ length: count }, (_, i) => {
    const x = (i * 37) % 100;
    const y = (i * 53) % 100;
    const size = 2 + ((i * 7) % 6);
    const delay = `${(i * 113) % 2400}ms`;
    const duration = `${2400 + ((i * 167) % 2200)}ms`;
    return {
      left: `${x}%`,
      top: `${y}%`,
      delay,
      duration,
      size,
    };
  });
}

export default function Home() {
  const router = useRouter();
  const dots = useMemo(() => buildDots(56), []);

  function enterLearning() {
    router.push("/zh/chapters");
  }

  return (
    <main className="hero-bg relative flex min-h-screen items-center justify-center overflow-hidden px-6">
      <div className="pointer-events-none absolute inset-0">
        {dots.map((dot, idx) => (
          <span
            key={idx}
            className="hero-dot absolute rounded-full"
            style={{
              left: dot.left,
              top: dot.top,
              width: `${dot.size}px`,
              height: `${dot.size}px`,
              animationDelay: dot.delay,
              animationDuration: dot.duration,
            }}
          />
        ))}
      </div>

      <section className="hero-card relative z-10 w-full max-w-3xl rounded-3xl border border-white/30 bg-white/65 px-8 py-14 text-center shadow-2xl backdrop-blur-md">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sky-700/80">learn-deep-agents</p>
        <h1 className="mt-4 text-4xl font-bold tracking-tight text-zinc-900 sm:text-5xl">欢迎来到 Deep Agents 学习站</h1>
        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-zinc-700 sm:text-lg">
          章节学习、源码对照、前端演练三视图一体化。点击下方入口，继续进入你最近学习的章节。
        </p>

        <div className="mt-10 flex justify-center">
          <button type="button" onClick={enterLearning} className="enter-btn group relative inline-flex items-center gap-3 rounded-full px-8 py-4 text-lg font-semibold text-white">
            <span className="enter-btn-glow absolute inset-0 rounded-full" />
            <span className="relative">进入学习</span>
            <span className="relative transition-transform duration-300 group-hover:translate-x-1">→</span>
          </button>
        </div>
      </section>
    </main>
  );
}
