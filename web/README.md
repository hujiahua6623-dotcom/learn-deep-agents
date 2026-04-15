# Web 学习站点（Vite）

轻量 **Hash 路由** 文档与路径可视化；与 [docs/zh/INFORMATION-ARCHITECTURE.md](../docs/zh/INFORMATION-ARCHITECTURE.md) 一致。**章节内「学习 + 源码 + 演练」** 请优先使用仓库根目录的 [web-next/](../web-next/)（Next，构建期抽取 + 三 Tab）。

## 开发与构建

```bash
cd web
npm install
npm run dev      # 默认 http://localhost:5173
npm run build    # 输出到 web/dist/
```

## 路由（Hash）

| Hash | 职责 |
|------|------|
| `#/zh/docs?doc=docs/zh/s00-architecture-overview.md` | 文档阅读页：左侧目录 + 右侧 Markdown 正文 |
| `#/zh/timeline` | 章节时间线：顺序、摘要、难度、官方链接 |
| `#/zh/layers` | 阶段地图：A/B/C/D 与章节 ID |
| `#/zh/compare?from=s03&to=s04` | 对比两章的 `addsMechanism` / `commonConfusion` |

入口默认指向 `#/zh/docs?doc=docs/zh/s00-architecture-overview.md`（见 `src/main.js`）。

## 数据源

静态 [data/chapters.json](./data/chapters.json) + [data/docs-index.json](./data/docs-index.json)。

- `chapters.json`：主章节元数据
- `docs-index.json`：桥接文档与辅助文档目录

更新课程时同步编辑这些文件（或通过脚本从 Markdown 生成）。

## 技术栈

- [Vite](https://vitejs.dev/) 6
- Markdown 渲染：`marked` + `dompurify`
- 文档加载：`import.meta.glob("../../../docs/zh/*.md", { query: "?raw" })`
