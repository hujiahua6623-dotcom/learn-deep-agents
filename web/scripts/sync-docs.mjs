import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const webRoot = path.resolve(__dirname, "..");
const repoRoot = path.resolve(webRoot, "..");
const zhDir = path.join(repoRoot, "docs", "zh");
const outFile = path.join(webRoot, "data", "docs-content.json");

const files = fs
  .readdirSync(zhDir, { withFileTypes: true })
  .filter((d) => d.isFile() && d.name.endsWith(".md"))
  .map((d) => d.name)
  .sort();

const payload = {};
for (const name of files) {
  const rel = `docs/zh/${name}`;
  const abs = path.join(zhDir, name);
  payload[rel] = fs.readFileSync(abs, "utf8");
}

fs.writeFileSync(outFile, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
console.log(`synced ${files.length} docs -> web/data/docs-content.json`);
