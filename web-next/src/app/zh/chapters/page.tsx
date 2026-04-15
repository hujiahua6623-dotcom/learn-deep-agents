import { ChaptersEntryRedirect } from "@/components/ChaptersEntryRedirect";
import { readChaptersMeta } from "@/lib/data";

export default async function ChaptersPage() {
  const chapters = await readChaptersMeta();
  return <ChaptersEntryRedirect chapterIds={chapters.map((c) => c.id)} />;
}
