# learn-deep-agents · Next 教学站

对齐 **learn-claude-code** 思路：构建期抽取 `agents/` 与 `docs/zh/` → `src/data/generated/*.json`，页面只消费数据；章节页提供 **学习 / 源码 / 演练** 三视图。演练为 **纯前端剧本**（不调用 LLM），与真实 trace 不等价。

## 前置

- Node 20+
- 在**仓库根目录**检出完整树（脚本会读取 `../agents`、`../docs/zh`、`../web/data/chapters.json`）。

## 常用命令

```bash
cd web-next
npm install
npm run dev
```

- `npm run extract`：生成 `src/data/generated/versions.json` 与 `docs.json`（`predev` / `prebuild` 会自动执行）。
- `npm run build`：抽取 + 生产构建。

若全局 `~/.npm` 缓存出现权限问题，可使用本地缓存目录安装：

```bash
npm install --cache ./.npm-cache
```

## 路由

- `/zh/chapters`：章节索引
- `/zh/chapters/[id]?tab=learn|source|lab`：单章三 Tab（`tab` 可省略，默认学习）

## 与 Vite 文档站的关系

根目录 `web/` 仍为 **轻量 Hash 路由文档站**（timeline / layers / compare）。Next 站侧重章节内 **Markdown + 对齐源码 + 分步演练**；两者可并存，按需选择入口。
