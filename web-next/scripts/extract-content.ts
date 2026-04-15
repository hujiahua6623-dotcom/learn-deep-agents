/**
 * Build-time extract: agents/*.py + docs/zh (via web/data/chapters.json docPath)
 * → src/data/generated/versions.json + docs.json
 */
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const webNextRoot = join(__dirname, "..");
const repoRoot = join(webNextRoot, "..");
const outDir = join(webNextRoot, "src", "data", "generated");

type ChapterMeta = {
  id: string;
  title: string;
  docPath: string;
  agentExample: string | null;
};

type AgentVersion = {
  id: string;
  filename: string;
  title: string;
  source: string;
  loc: number;
  toolsDiscovered: string[];
  functions: string[];
  classes: string[];
  importsSummary: string;
};

type DocsChapter = {
  id: string;
  title: string;
  docPath: string;
  markdown: string;
};

type BridgeMeta = { id: string; title: string; docPath: string; group: string };

type DocsBridge = BridgeMeta & { markdown: string };

function chapterIdFromAgentFilename(name: string): string | null {
  const m = /^s(\d{2})_/i.exec(name);
  return m ? `s${m[1]}` : null;
}

function topLevelDefs(source: string): string[] {
  const names: string[] = [];
  for (const line of source.split("\n")) {
    const m = /^def ([a-zA-Z0-9_]+)\s*\(/.exec(line);
    if (m) names.push(m[1]);
  }
  return [...new Set(names)];
}

function topLevelClasses(source: string): string[] {
  const names: string[] = [];
  for (const line of source.split("\n")) {
    const m = /^class ([a-zA-Z0-9_]+)/.exec(line);
    if (m) names.push(m[1]);
  }
  return [...new Set(names)];
}

function importsSummary(source: string): string {
  const lines = source.split("\n").slice(0, 48);
  const im = lines.filter((l) => /^(import |from )/.test(l.trim()));
  return im.slice(0, 12).join("\n");
}

function discoverTools(source: string): string[] {
  const found = new Set<string>();
  const hints = [
    "write_todos",
    "read_todos",
    "ls",
    "read_file",
    "write_file",
    "edit_file",
    "tavily_search",
    "internet_search",
  ];
  for (const h of hints) {
    if (source.includes(h)) found.add(h);
  }
  return [...found].sort();
}

async function extractAgents(): Promise<AgentVersion[]> {
  const dir = join(repoRoot, "agents");
  const files = await readdir(dir);
  const out: AgentVersion[] = [];
  for (const file of files) {
    if (!file.endsWith(".py")) continue;
    if (file === "__init__.py" || file === "_util.py") continue;
    const id = chapterIdFromAgentFilename(file);
    if (!id) continue;
    const source = await readFile(join(dir, file), "utf-8");
    const loc = source.split("\n").length;
    const docstring = source.match(/^"""([\s\S]*?)"""/m)?.[1]?.trim() ?? "";
    const firstLine = docstring.split("\n").find((l) => l.trim().length > 0) ?? "";
    const titleGuess = firstLine || file.replace(/\.py$/, "").replace(/_/g, " ");
    out.push({
      id,
      filename: file,
      title: titleGuess,
      source,
      loc,
      toolsDiscovered: discoverTools(source),
      functions: topLevelDefs(source),
      classes: topLevelClasses(source),
      importsSummary: importsSummary(source),
    });
  }
  out.sort((a, b) => a.id.localeCompare(b.id));
  return out;
}

async function extractDocs(chapters: ChapterMeta[]): Promise<Record<string, DocsChapter>> {
  const byId: Record<string, DocsChapter> = {};
  for (const ch of chapters) {
    const abs = join(repoRoot, ch.docPath);
    let markdown = "";
    try {
      markdown = await readFile(abs, "utf-8");
    } catch {
      markdown = `<!-- missing: ${ch.docPath} -->\n`;
    }
    byId[ch.id] = {
      id: ch.id,
      title: ch.title,
      docPath: ch.docPath,
      markdown,
    };
  }
  return byId;
}

async function extractBridges(): Promise<DocsBridge[]> {
  const idxPath = join(repoRoot, "web", "data", "docs-index.json");
  const idx = JSON.parse(await readFile(idxPath, "utf-8")) as { bridges: BridgeMeta[] };
  const out: DocsBridge[] = [];
  for (const b of idx.bridges ?? []) {
    const abs = join(repoRoot, b.docPath);
    let markdown = "";
    try {
      markdown = await readFile(abs, "utf-8");
    } catch {
      markdown = `<!-- missing: ${b.docPath} -->\n`;
      console.warn(`extract-content: missing bridge file ${b.docPath}`);
    }
    out.push({ ...b, markdown });
  }
  return out;
}

async function main() {
  const chaptersPath = join(repoRoot, "web", "data", "chapters.json");
  const raw = await readFile(chaptersPath, "utf-8");
  const chapters = JSON.parse(raw) as ChapterMeta[];

  const [agents, docsChapters, bridges] = await Promise.all([
    extractAgents(),
    extractDocs(chapters),
    extractBridges(),
  ]);

  await mkdir(outDir, { recursive: true });

  const versionsPayload = { generatedAt: new Date().toISOString(), agents };
  const docsPayload = {
    generatedAt: new Date().toISOString(),
    locale: "zh" as const,
    chapters: docsChapters,
    bridges,
  };

  await writeFile(join(outDir, "versions.json"), JSON.stringify(versionsPayload, null, 2), "utf-8");
  await writeFile(join(outDir, "docs.json"), JSON.stringify(docsPayload, null, 2), "utf-8");

  const chapterCount = Object.keys(docsChapters).length;
  console.log(
    `extract-content: wrote versions.json (${agents.length} agents) and docs.json (${chapterCount} chapters, ${bridges.length} bridges).`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
