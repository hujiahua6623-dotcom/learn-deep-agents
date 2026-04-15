import DOMPurify from "dompurify";
import hljs from "highlight.js/lib/core";
import bash from "highlight.js/lib/languages/bash";
import javascript from "highlight.js/lib/languages/javascript";
import { marked } from "marked";
import { markedHighlight } from "marked-highlight";
import python from "highlight.js/lib/languages/python";
import json from "highlight.js/lib/languages/json";
import markdown from "highlight.js/lib/languages/markdown";
import plaintext from "highlight.js/lib/languages/plaintext";
import chapters from "../data/chapters.json";
import docsIndex from "../data/docs-index.json";
import docsContent from "../data/docs-content.json";

const app = document.getElementById("app");
const mdCache = new Map();

hljs.registerLanguage("python", python);
hljs.registerLanguage("bash", bash);
hljs.registerLanguage("shell", bash);
hljs.registerLanguage("sh", bash);
hljs.registerLanguage("javascript", javascript);
hljs.registerLanguage("js", javascript);
hljs.registerLanguage("json", json);
hljs.registerLanguage("markdown", markdown);
hljs.registerLanguage("plaintext", plaintext);
hljs.registerLanguage("text", plaintext);
hljs.registerLanguage("txt", plaintext);

marked.use(
  markedHighlight({
    langPrefix: "hljs language-",
    highlight(code, lang) {
      const normalized = (lang || "").toLowerCase();
      if (normalized && hljs.getLanguage(normalized)) {
        return hljs.highlight(code, { language: normalized }).value;
      }
      return hljs.highlightAuto(code).value;
    },
  }),
);

function parseRoute() {
  const h = window.location.hash.replace(/^#/, "") || "/zh/docs?doc=docs/zh/s00-architecture-overview.md";
  const [path, query = ""] = h.split("?");
  const params = new URLSearchParams(query);
  return { path, params };
}

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function docLink(docPath) {
  return `#/zh/docs?doc=${encodeURIComponent(docPath)}`;
}

function stageLabel(stage) {
  return {
    A: "阶段 A — 入门基线",
    B: "阶段 B — 核心机制",
    C: "阶段 C — 工程化",
    D: "阶段 D — 应用与选型",
  }[stage] || stage;
}

function allDocsFlat() {
  const bridge = docsIndex.bridges || [];
  const chapterDocs = chapters.map((c) => ({
    id: c.id,
    title: `${c.id} ${c.title}`,
    docPath: c.docPath,
    group: stageLabel(c.stage),
  }));
  return [...bridge, ...chapterDocs];
}

function buildDocSidebar(currentDocPath) {
  const bridgeGroups = {};
  for (const b of docsIndex.bridges || []) {
    if (!bridgeGroups[b.group]) bridgeGroups[b.group] = [];
    bridgeGroups[b.group].push(b);
  }

  const chapterByStage = { A: [], B: [], C: [], D: [] };
  for (const c of chapters) chapterByStage[c.stage].push(c);

  let html = `<aside class="docs-sidebar"><h2>学习目录</h2>`;

  for (const [group, items] of Object.entries(bridgeGroups)) {
    html += `<section class="nav-group"><h3>${esc(group)}</h3>`;
    for (const item of items) {
      const active = item.docPath === currentDocPath ? "active" : "";
      html += `<a class="nav-item ${active}" href="${docLink(item.docPath)}">${esc(item.id)} ${esc(item.title)}</a>`;
    }
    html += `</section>`;
  }

  html += `<section class="nav-group"><h3>主章节</h3>`;
  for (const st of ["A", "B", "C", "D"]) {
    html += `<div class="nav-subtitle">${esc(stageLabel(st))}</div>`;
    for (const c of chapterByStage[st]) {
      const active = c.docPath === currentDocPath ? "active" : "";
      html += `<a class="nav-item ${active}" href="${docLink(c.docPath)}">${esc(c.id)} ${esc(c.title)}</a>`;
    }
  }
  html += `</section></aside>`;
  return html;
}

function injectHeadingAnchors(container) {
  const headings = Array.from(container.querySelectorAll("h2, h3"));
  const tocItems = [];
  headings.forEach((el, idx) => {
    const id = `sec-${idx}-${el.textContent.trim().toLowerCase().replace(/[^\w\u4e00-\u9fa5]+/g, "-")}`;
    el.id = id;
    tocItems.push({ id, level: el.tagName.toLowerCase(), text: el.textContent });
  });
  return tocItems;
}

function enhanceCodeBlocks(container) {
  const blocks = Array.from(container.querySelectorAll("pre > code"));
  blocks.forEach((codeEl) => {
    const pre = codeEl.parentElement;
    if (!pre) return;
    const m = codeEl.className.match(/language-([a-z0-9_+-]+)/i);
    const lang = (m?.[1] || "code").toUpperCase();
    pre.dataset.lang = lang;
  });
}

async function loadMarkdown(docPath) {
  if (mdCache.has(docPath)) return mdCache.get(docPath);

  if (docsContent[docPath]) {
    const content = docsContent[docPath];
    mdCache.set(docPath, content);
    return content;
  }

  throw new Error(`未找到文档内容: ${docPath}`);
}

function findPrevNext(docPath) {
  const docs = allDocsFlat();
  const idx = docs.findIndex((d) => d.docPath === docPath);
  return {
    prev: idx > 0 ? docs[idx - 1] : null,
    next: idx >= 0 && idx < docs.length - 1 ? docs[idx + 1] : null,
  };
}

async function renderDocs(params) {
  const currentDocPath = params.get("doc") || "docs/zh/s00-architecture-overview.md";
  const sidebarHtml = buildDocSidebar(currentDocPath);
  app.innerHTML = `<div class="docs-layout">${sidebarHtml}<section class="docs-main"><p class="muted">加载文档中...</p></section></div>`;

  const main = app.querySelector(".docs-main");
  try {
    const raw = await loadMarkdown(currentDocPath);
    const html = DOMPurify.sanitize(marked.parse(raw));
    const { prev, next } = findPrevNext(currentDocPath);
    main.innerHTML = `
      <div class="doc-toolbar">
        <div class="muted"><code>${esc(currentDocPath)}</code></div>
        <div class="doc-nav-btns">
          ${prev ? `<a class="btn-link" href="${docLink(prev.docPath)}">← ${esc(prev.id)}</a>` : "<span></span>"}
          ${next ? `<a class="btn-link" href="${docLink(next.docPath)}">${esc(next.id)} →</a>` : ""}
        </div>
      </div>
      <article class="markdown-body">${html}</article>
      <aside class="toc"><h3>本页目录</h3><ul class="toc-list"></ul></aside>
    `;

    const article = main.querySelector(".markdown-body");
    enhanceCodeBlocks(article);
    const toc = injectHeadingAnchors(article);
    const tocList = main.querySelector(".toc-list");
    tocList.innerHTML = toc
      .map((x) => `<li class="toc-${x.level}"><a href="#/zh/docs?doc=${encodeURIComponent(currentDocPath)}&anchor=${encodeURIComponent(x.id)}">${esc(x.text)}</a></li>`)
      .join("");

    const anchor = params.get("anchor");
    if (anchor) {
      const target = article.querySelector(`#${CSS.escape(anchor)}`);
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  } catch (err) {
    main.innerHTML = `<h1>文档加载失败</h1><p class="muted">${esc(err.message || String(err))}</p>`;
  }
}

function renderTimeline() {
  const byStage = { A: [], B: [], C: [], D: [] };
  for (const ch of chapters) byStage[ch.stage].push(ch);

  let html = '<h1>章节时间线</h1><p class="muted">数据来自 web/data/chapters.json</p>';
  for (const st of ["A", "B", "C", "D"]) {
    html += `<section class="stage"><div class="stage-title">${stageLabel(st)}</div>`;
    for (const ch of byStage[st]) {
      const links =
        ch.officialLinks?.map((l) => `<li><a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a></li>`).join("") || "";
      html += `<article class="card">
        <div><strong>${esc(ch.id)}</strong> — ${esc(ch.title)} <small>难度 ${esc(String(ch.difficulty))}</small></div>
        <div>${esc(ch.summary)}</div>
        <div class="muted">文档: <code>${esc(ch.docPath)}</code>${ch.agentExample ? ` · 示例: <code>${esc(ch.agentExample)}</code>` : ""}</div>
        <div><a class="btn-link" href="${docLink(ch.docPath)}">阅读章节</a></div>
        ${links ? `<ul class="official">${links}</ul>` : ""}
      </article>`;
    }
    html += "</section>";
  }
  app.innerHTML = html;
}

function renderLayers() {
  const byStage = { A: [], B: [], C: [], D: [] };
  for (const ch of chapters) byStage[ch.stage].push(ch);
  let html = '<h1>阶段地图</h1><p class="muted">按阶段聚合章节 ID</p>';
  for (const st of ["A", "B", "C", "D"]) {
    const chapterLinks = byStage[st]
      .map((c) => `<a href="${docLink(c.docPath)}">${esc(c.id)}</a>`)
      .join(", ");
    html += `<section class="card"><strong>${stageLabel(st)}</strong><div class="muted">${chapterLinks || "（无）"}</div></section>`;
  }
  app.innerHTML = html;
}

function renderCompare(params) {
  const fromId = params.get("from") || "s03";
  const toId = params.get("to") || "s04";
  const from = chapters.find((c) => c.id === fromId);
  const to = chapters.find((c) => c.id === toId);
  if (!from || !to) {
    app.innerHTML = `<h1>对比</h1><p>未找到章节: ${esc(fromId)} / ${esc(toId)}</p>`;
    return;
  }
  const opts = chapters.map((c) => `<option value="${c.id}" ${c.id === fromId ? "selected" : ""}>${c.id}</option>`).join("");
  const opts2 = chapters.map((c) => `<option value="${c.id}" ${c.id === toId ? "selected" : ""}>${c.id}</option>`).join("");
  const am = (to.addsMechanism || []).map((m) => `<li>${esc(m)}</li>`).join("");
  const cf = (to.commonConfusion || []).map((m) => `<li>${esc(m)}</li>`).join("");
  app.innerHTML = `<h1>相邻章节对比</h1>
    <label>From <select id="cf">${opts}</select></label>
    <label>To <select id="ct">${opts2}</select></label>
    <button id="go" type="button">更新</button>
    <section class="card" style="margin-top:1rem">
      <div><strong>${esc(from.id)}</strong> ${esc(from.title)}</div>
      <p class="muted">${esc(from.summary)}</p>
      <a class="btn-link" href="${docLink(from.docPath)}">阅读 ${esc(from.id)}</a>
    </section>
    <section class="card">
      <div><strong>${esc(to.id)}</strong> ${esc(to.title)}</div>
      <p class="muted">${esc(to.summary)}</p>
      <p><strong>新增机制</strong></p><ul>${am}</ul>
      <p><strong>易混点</strong></p><ul>${cf}</ul>
      <a class="btn-link" href="${docLink(to.docPath)}">阅读 ${esc(to.id)}</a>
    </section>`;
  document.getElementById("go").addEventListener("click", () => {
    const a = document.getElementById("cf").value;
    const b = document.getElementById("ct").value;
    window.location.hash = `#/zh/compare?from=${encodeURIComponent(a)}&to=${encodeURIComponent(b)}`;
  });
}

async function route() {
  const { path, params } = parseRoute();
  if (path === "/zh/docs") await renderDocs(params);
  else if (path === "/zh/timeline") renderTimeline();
  else if (path === "/zh/layers") renderLayers();
  else if (path === "/zh/compare") renderCompare(params);
  else window.location.hash = "#/zh/docs?doc=docs/zh/s00-architecture-overview.md";
}

window.addEventListener("hashchange", () => {
  void route();
});
void route();
