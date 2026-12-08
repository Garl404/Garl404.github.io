# GitHub 风格的个人站：博客 + 论文分享

一个**零依赖**的静态站点：Markdown 写作 → `node` 一键构建 → 托管在 GitHub Pages 上，永久免费。
视觉上照着 GitHub 的界面语言来做——深色代码底色、仓库卡片、贡献热力图、Markdown 排版，
再叠一层柔和的环境光，深色 / 浅色跟随系统并可手动切换。

![首页（深色）](preview/home-dark.png)

## 这是免费的么？

是。GitHub Pages 对**公开仓库**免费，限制为：

| 项目 | 限制 |
| --- | --- |
| 站点体积 | 1 GB |
| 月流量 | 100 GB（软限制） |
| 构建次数 | 每小时 10 次（软限制） |
| HTTPS | 免费，自动签发证书 |
| 自定义域名 | 免费，域名本身需自己购买 |
| 私有仓库 | 部署 Pages 需要付费计划（Pro 及以上） |

## 站点里有什么

**GitHub 风格的界面**

- 顶部标签栏（概述 / 博客 / 论文 / 关于），当前项带橙色下划线
- 首页左侧是个人资料卡：头像 + 姓名 + 简介 + 社交链接 + 常用标签
- 论文用「仓库卡片」呈现：标题、描述、标签、语言点、年份，悬停有微光描边
- 文章列表是仓库列表的样式：标题、摘要、标签、右侧等宽字体日期
- 正文排版对齐 GitHub Markdown：标题下划线、代码块、表格、引用

**真实的贡献热力图**

首页那张绿色的格子图不是装饰：构建时会把所有文章和论文的日期统计成过去 53 周的数据，
悬停能看到「2026-12-08 · 1 次贡献」。写得越多，格子越绿。

**柔和的光线**

固定的环境光层（左上蓝、右上紫、底部青绿）透过半透明的顶栏和卡片边缘，
卡片悬停时描边会微微发光；深色模式更明显，浅色模式收敛成一层淡蓝薄雾。

**其它**

- 深色 / 浅色 / 跟随系统，手动切换后会记忆（不写死系统偏好）
- 博客和论文页支持实时搜索 + 标签筛选，`?q=` 和 `?tag=` 可分享
- RSS、`sitemap.xml`、`search.json`、404 页、OG/meta、响应式、`/` 聚焦搜索框

| 浅色模式 | 论文列表 |
| --- | --- |
| ![首页（浅色）](preview/home-light.png) | ![论文列表](preview/papers-dark.png) |

| 文章页 | 论文笔记 |
| --- | --- |
| ![文章页](preview/post-dark.png) | ![论文页](preview/paper-dark.png) |

移动端：

<img src="preview/home-mobile.png" width="300" alt="移动端首页">

## 快速开始

需要 Node.js 18+（`node --version` 确认一下）。

```bash
npm run build   # 生成 docs/
npm run dev     # 本地预览 http://localhost:4000
npm run check   # 检查断链和 meta
```

## 改成你自己的

所有个人信息都在 `site.config.json`：

| 字段 | 说明 |
| --- | --- |
| `title` | 站点标题（标签页、RSS） |
| `author` / `handle` | 显示名 / GitHub 用户名 |
| `avatar` | 头像路径，默认 `/assets/avatar.svg` |
| `bio` / `location` / `email` | 资料卡上的简介、所在地、邮箱 |
| `url` | 站点地址，用于 canonical、RSS、sitemap |
| `baseUrl` | 部署在子路径时填 `"/仓库名"`，否则留空 |
| `cname` | 自定义域名，填了会生成 `CNAME` |
| `nav` | 顶部标签 |
| `social` | GitHub / Scholar / ORCID 链接 |

换成自己的头像：把图片放到 `src/assets/`（比如 `avatar.png`），再把 `avatar` 改成 `/assets/avatar.png`。
建议正方形，不小于 400×400。

## 写文章

```bash
npm run new "我的文章标题"           # 新建文章
npm run new "某篇论文的笔记" --paper  # 新建论文条目
npm run build
```

也可以手动在 `src/content/posts/` 下建 `YYYY-MM-DD-slug.md`：

```markdown
---
title: 文章标题
date: 2026-12-08
tags: [标签一, 标签二]
summary: 一句话摘要，会出现在列表页、RSS 和搜索结果里。
---

正文。
```

`draft: true` 的文章构建时会跳过（`npm run build:drafts` 可强制包含）。

论文条目在 `src/content/papers/`：

```markdown
---
title: Attention Is All You Need
authors: Ashish Vaswani, Noam Shazeer, ...
venue: NeurIPS
year: 2017
tags: [Transformer, NLP]
summary: 一句话概括贡献。
pdf: https://arxiv.org/pdf/1706.03762
arxiv: https://arxiv.org/abs/1706.03762
doi: 10.48550/arXiv.1706.03762
code: https://github.com/...
---

读后感、方法拆解、实验复现……
```

> 热力图只统计「文章」和「论文」的 `date` 字段。论文的 `date` 是发表日期，
> 所以一篇旧论文不会点亮今年的格子——这是有意的。

## 目录结构

```text
.
├─ site.config.json        # 站点配置
├─ src/
│  ├─ build.mjs            # 构建入口（含热力图统计）
│  ├─ lib/
│  │  ├─ markdown.mjs      # 零依赖 Markdown 渲染器
│  │  ├─ frontmatter.mjs   # front matter 解析
│  │  └─ render.mjs        # 页面模板（图标、卡片、热力图）
│  ├─ content/
│  │  ├─ posts/            # 博客文章
│  │  ├─ papers/           # 论文条目
│  │  └─ pages/about.md    # 「关于」页
│  └─ assets/              # CSS / JS / 头像 / 图标
├─ tools/                  # 预览服务器、脚手架、断链检查
└─ docs/                   # 构建产物（Pages 直接托管）
```

构建会清空并重建 `docs/`，不要手动改里面的文件。

## 部署到 GitHub Pages

### 1. 建仓库

- 仓库名叫 `用户名.github.io` → 地址 `https://用户名.github.io/`
- 其他名字（例如 `blog`）→ 地址 `https://用户名.github.io/blog/`，
  这时要把 `site.config.json` 的 `baseUrl` 改成 `"/blog"`

### 2. 推送

```bash
git remote add origin https://github.com/用户名/仓库名.git
git push -u origin main
```

### 3. 打开 Pages

**Settings → Pages**：Source 选 **Deploy from a branch**，Branch 选 **main**，目录选 **/docs**，保存。

产物里已经带了 `.nojekyll`，Pages 会原样托管，不会被 Jekyll 处理。

### 4. 以后更新

```bash
npm run build && git add -A && git commit -m "post: 新文章" && git push
```

## 绑定自己的域名（可选）

1. Pages 设置里填域名（或设置 `cname`），域名服务商处添加解析：

```text
A     @    185.199.108.153
A     @    185.199.109.153
A     @    185.199.110.153
A     @    185.199.111.153
CNAME www 用户名.github.io
```

2. 回到 Pages 勾选 **Enforce HTTPS**。

## 想改配色

`src/assets/css/style.css` 顶部是设计变量，深色和浅色各一套（对齐 GitHub Primer 的色值）：

```css
:root { --canvas: #ffffff; --fg: #1f2328; --accent: #0969da; }
:root[data-theme="dark"] { --canvas: #0d1117; --fg: #e6edf3; --accent: #58a6ff; }
```

环境光的强度在 `--glow-a / --glow-b / --glow-c`，热力图格子在 `--heat-0 … --heat-4`。

## 常见问题

**想在写完 push 后自动构建？**
新建 `.github/workflows/deploy.yml`：

```yaml
name: Deploy site
on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: node src/build.mjs
      - uses: actions/upload-pages-artifact@v3
        with:
          path: docs
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

然后把 Pages 的 Source 改成 **GitHub Actions**（与分支部署二选一），并把 `docs/` 加进 `.gitignore`。

**构建产物是确定的么？**
是。热力图的右端点取「最新内容的日期」而不是今天，所以同样的内容永远得到同样的 HTML。

**能不能加一个「项目」板块，像 GitHub 的 Pinned repositories 那样？**
可以。现在的「资料库卡片」由 `papers` 渲染，加一个 `src/content/projects/` 和对应的卡片模板即可。

## 许可

站点代码可自由使用；示例文章与笔记内容采用 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh)。
发布前请替换 `site.config.json`、`src/assets/avatar.*`、`src/content/pages/about.md` 以及示例文章里的占位信息。
