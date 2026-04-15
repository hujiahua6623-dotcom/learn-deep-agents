import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-lg px-4 py-24 text-center">
      <h1 className="text-2xl font-semibold text-zinc-900">未找到该章节</h1>
      <p className="mt-3 text-sm text-zinc-600">请从章节索引选择有效 id（s01–s12）。</p>
      <Link className="mt-8 inline-block text-sky-700 underline-offset-2 hover:text-sky-900" href="/zh/chapters">
        返回章节索引
      </Link>
    </main>
  );
}
