export type OfficialLink = { label: string; url: string };

export type ChapterMeta = {
  id: string;
  stage: string;
  title: string;
  summary: string;
  docPath: string;
  agentExample: string | null;
  dependsOn: string[];
  officialLinks: OfficialLink[];
  difficulty: number;
  addsMechanism: string[];
  commonConfusion: string[];
};

export type AgentVersion = {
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

export type VersionsFile = {
  generatedAt: string;
  agents: AgentVersion[];
};

export type DocsChapter = {
  id: string;
  title: string;
  docPath: string;
  markdown: string;
};

/** Bridge / aux doc from web/data/docs-index.json + extracted markdown */
export type DocsBridge = {
  id: string;
  title: string;
  docPath: string;
  group: string;
  markdown: string;
};

/** Sidebar payload (no markdown) */
export type DocsBridgeNav = Pick<DocsBridge, "id" | "title" | "docPath" | "group">;

export type DocsFile = {
  generatedAt: string;
  locale: "zh";
  chapters: Record<string, DocsChapter>;
  bridges: DocsBridge[];
};

export type LabStep = {
  id: string;
  title: string;
  bodyMd?: string;
  asciiDiagram?: string;
  codeRef?: { filename: string; snippet: string };
  callout?: string;
};

export type LabScript = {
  chapterId: string;
  title: string;
  steps: LabStep[];
};
