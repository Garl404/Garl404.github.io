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

- 顶部标签栏（概述 / 博客 / 论文 / 文件 / 关于），当前项带橙色下划线
- 首页左侧是个人资料卡：头像 + 姓名 + 简介 + 社交链接 + 常用标签
- 论文用「仓库卡片」呈现：标题、描述、标签、语言点、年份，悬停有微光描边
- 文章列表是仓库列表的样式：标题、摘要、标签、右侧等宽字体日期
- 正文排版对齐 GitHub Markdown：标题下划线、代码块、表格、引用

**两套头像，跟随主题切换**

头像有深色和浅色两个版本（`avatar-dark.png` / `avatar-light.png`），
顶栏、资料卡、页脚和浏览器标签页图标全部用它。切到深色模式换深色版，浅色模式换浅色版，
跟随系统时也会自动切——同一份头像，两种模式都好看。

**贡献统计 = 文章 + 文件 + 迭代**

首页的绿色格子图是真实的贡献记录，构建时从三个来源统计过去 53 周：

| 类型 | 来源 | 计数方式 |
| --- | --- | --- |
| 文章 | `src/content/posts/`、`papers/` | 每篇按 `date` 记 1 次 |
| 文件 | `src/content/files/` | 每个上传的文件记 1 次 |
| 迭代 | `git log` | 每次提交记 1 次 |

悬停能看到当天的明细，比如「2026-12-08 · 3 次贡献（文章 1 · 迭代 2）」；
卡片下方还有一行「过去 53 周：文章 3 · 迭代 2 · 文件 1」的小结。
不想把提交算进去就加 `--no-git`（CI 里浅克隆时建议这么用）。

**柔和的光线**

固定的环境光层（左上蓝、右上紫、底部青绿）透过半透明的顶栏和卡片边缘，
卡片悬停时描边会微微发光；深色模式更明显，浅色模式收敛成一层淡蓝薄雾。

**其它**

- 深色 / 浅色 / 跟随系统，手动切换后会记忆（不写死系统偏好）
- 博客、论文、文件页支持实时搜索 + 标签筛选，`?q=` 和 `?tag=` 可分享
- RSS、`sitemap.xml`、`search.json`、404 页、OG/meta、响应式、`/` 聚焦搜索框

| 浅色模式 | 论文列表 |
| --- | --- |
| ![首页（浅色）](preview/home-light.png) | ![论文列表](preview/papers-dark.png) |

| 文章页 | 论文笔记 |
| --- | --- |
| ![文章页](preview/post-dark.png) | ![论文页](preview/paper-dark.png) |

| 文件页 | 移动端 |
| --- | --- |
| ![文件页](preview/files-dark.png) | <img src="preview/home-mobile.png" width="260" alt="移动端首页"> |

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
| `avatar` | 头像：`{ light, dark }` 两版路径，或直接写一个字符串 |
| `avatarIcon` | 浏览器标签页图标（可选） |
| `bio` / `location` / `email` | 资料卡上的简介、所在地、邮箱 |
| `url` | 站点地址，用于 canonical、RSS、sitemap |
| `baseUrl` | 部署在子路径时填 `"/仓库名"`，否则留空 |
| `cname` | 自定义域名，填了会生成 `CNAME` |
| `nav` | 顶部标签 |
| `social` | GitHub / Scholar / ORCID 链接 |

**换头像**：准备两张正方形图（建议 560×560，透明背景的圆形更好），放到 `src/assets/`：

```json
"avatar": { "light": "/assets/avatar-light.png", "dark": "/assets/avatar-dark.png" }
```

两张图会同时渲染，CSS 按当前主题显示其中一张，系统主题变化也会跟着切。
如果只有一张图，直接写 `"avatar": "/assets/me.png"` 也能用。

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

## 上传文件

把文件本体放进 `src/assets/files/`，再在 `src/content/files/` 建一条记录：

```markdown
---
title: 深度学习阅读清单
date: 2026-12-09
kind: Markdown          # PDF / Slide / ZIP ……
size: 1.8 KB            # 只是显示用，手动写
href: /assets/files/reading-list.md
tags: [清单, 论文]
summary: 按主题整理的论文清单。
---
```

构建后文件会出现在 `/files/` 页面，带下载按钮，同时计入贡献统计。

## 贡献统计口径

热力图统计三类事件，全部由构建时现算：

- **文章**：`posts/` 和 `papers/` 的 `date`
- **文件**：`content/files/` 的 `date`
- **迭代**：`git log --no-merges` 的每个提交日期

因为论文的 `date` 是发表日期，一篇 2017 年的论文不会点亮今年的格子——这是有意的。

几个细节：

- 热力图右端点是「最新一次事件的日期」，不是今天，所以同样的仓库状态构建出的 HTML 完全一致。
- CI 里浅克隆（`fetch-depth: 1`）只有一条提交记录，统计会偏少；这种情况用 `node src/build.mjs --no-git`。
- 在没装 git 的环境里构建会自动跳过「迭代」，不会报错。

## 目录结构

```text
.
├─ site.config.json        # 站点配置
├─ src/
│  ├─ build.mjs            # 构建入口（内容 + git 提交 → 贡献统计）
│  ├─ lib/
│  │  ├─ markdown.mjs      # 零依赖 Markdown 渲染器
│  │  ├─ frontmatter.mjs   # front matter 解析
│  │  └─ render.mjs        # 页面模板（头像、卡片、热力图）
│  ├─ content/
│  │  ├─ posts/            # 博客文章
│  │  ├─ papers/           # 论文条目
│  │  ├─ files/            # 文件条目（元数据）
│  │  └─ pages/about.md    # 「关于」页
│  └─ assets/
│     ├─ css/ js/          # 样式与脚本
│     ├─ files/            # 真正要下载的文件
│     └─ avatar-*.png      # 深色 / 浅色头像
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
      # 浅克隆只有一条提交记录，所以关掉「迭代」统计
      - run: node src/build.mjs --no-git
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
是。热力图的右端点取「最新一次事件的日期」而不是今天，所以同样的内容和同样的提交历史，
永远得到同样的 HTML（`--no-git` 时则只看内容）。

**能不能加一个「项目」板块，像 GitHub 的 Pinned repositories 那样？**
可以。现在的「资料库卡片」由 `papers` 渲染，加一个 `src/content/projects/` 和对应的卡片模板即可。

## 许可

站点代码可自由使用；示例文章与笔记内容采用 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh)。
发布前请替换 `site.config.json`、`src/assets/avatar-*.png`、`src/content/pages/about.md` 以及示例文章里的占位信息。
