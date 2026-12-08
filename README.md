# 个人博客 + 论文分享站（GitHub Pages 免费托管）

一个**零依赖**的静态站点：Markdown 写作 → `node` 一键构建 → 产物托管在 GitHub Pages。
没有数据库、没有服务器、没有 npm 依赖，也不需要 Ruby / Jekyll。

![首页（浅色）](preview/home-light.png)

<details>
<summary>更多截图</summary>

深色模式：

![首页（深色）](preview/post-dark.png)

论文列表：

![论文列表](preview/papers-dark.png)

移动端：

<img src="preview/home-mobile.png" width="360" alt="移动端首页">

</details>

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

对个人博客来说，这些额度基本用不完。

## 快速开始

需要 Node.js 18+（`node --version` 确认一下）。

```bash
# 1. 改配置：把示例信息换成你自己的
#    site.config.json 里的 title / author / url / social

# 2. 构建
npm run build

# 3. 本地预览（默认 http://localhost:4000）
npm run dev

# 4. 检查断链和 meta
npm run check
```

## 写一篇新文章

```bash
npm run new "我的文章标题"           # 新建文章
npm run new "某篇论文的笔记" --paper  # 新建论文条目
npm run build                        # 重新构建
```

也可以手动在 `src/content/posts/` 下建文件，文件名建议 `YYYY-MM-DD-slug.md`：

```markdown
---
title: 文章标题
date: 2026-12-08
tags: [标签一, 标签二]
summary: 一句话摘要，会出现在列表页、RSS 和搜索结果里。
---

正文。
```

把 `draft: true` 写进 front matter，构建时就会跳过这篇（`npm run build:drafts` 可以强制包含）。

论文条目在 `src/content/papers/` 下，额外支持这些字段：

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

## 目录结构

```text
.
├─ site.config.json        # 站点配置（标题、作者、域名、导航、社交链接）
├─ src/
│  ├─ build.mjs            # 构建入口
│  ├─ lib/
│  │  ├─ markdown.mjs      # 零依赖 Markdown 渲染器
│  │  ├─ frontmatter.mjs   # front matter 解析
│  │  └─ render.mjs        # 页面模板
│  ├─ content/
│  │  ├─ posts/            # 博客文章
│  │  ├─ papers/           # 论文条目
│  │  └─ pages/about.md    # 「关于」页
│  └─ assets/              # CSS / JS / 图标
├─ tools/
│  ├─ serve.mjs            # 本地预览服务器
│  ├─ new-post.mjs         # 新建文章脚手架
│  └─ check-links.mjs      # 断链检查
└─ docs/                   # 构建产物（GitHub Pages 直接托管这里）
```

构建会清空并重建 `docs/`，所以**不要手动改 `docs/` 里的文件**。

## 部署到 GitHub Pages

### 1. 建仓库

在 GitHub 上新建一个**公开**仓库。仓库名决定访问地址：

- 仓库名叫 `用户名.github.io` → 地址是 `https://用户名.github.io/`
- 其他名字（例如 `blog`）→ 地址是 `https://用户名.github.io/blog/`

如果是第二种，记得把 `site.config.json` 里的 `baseUrl` 改成 `"/blog"`，否则 CSS 和图片会 404。

### 2. 推送代码

```bash
git init -b main
git add .
git commit -m "init: personal site"
git remote add origin https://github.com/用户名/仓库名.git
git push -u origin main
```

### 3. 打开 Pages

仓库 **Settings → Pages**：

- Source 选 **Deploy from a branch**
- Branch 选 **main**，目录选 **/docs**
- 保存，等 1～2 分钟

产物里已经带了 `.nojekyll`，Pages 会原样托管，不会被 Jekyll 处理。

### 4. 以后每次更新

```bash
npm run build && git add -A && git commit -m "post: 新文章" && git push
```

## 绑定自己的域名（可选）

1. 在 Pages 设置里填上域名，或在 `docs/CNAME` 里写一行域名。
2. 域名服务商处添加解析：

```text
A     @    185.199.108.153
A     @    185.199.109.153
A     @    185.199.110.153
A     @    185.199.111.153
CNAME www 用户名.github.io
```

3. 回到 Pages 设置，勾选 **Enforce HTTPS**。

也可以在 `site.config.json` 里设置 `"cname": "example.com"`，构建时会自动生成 `CNAME` 文件。

## 定制

- **配色**：改 `src/assets/css/style.css` 顶部 `:root` 里的 CSS 变量，深色模式在 `:root[data-theme="dark"]`。
- **导航**：改 `site.config.json` 的 `nav` 数组。
- **首页文案**：改 `site.config.json` 的 `headline` / `intro` / `role`。
- **配图**：放到 `src/assets/img/`，Markdown 里用 `/assets/img/xxx.png` 引用（有 `baseUrl` 时记得加前缀）。

## 常见问题

**想让文章同步到公众号 / 知乎？**
直接复制 `docs/blog/xxx/index.html` 的正文，或从 `src/content/posts/*.md` 复制 Markdown。

**能不能在网页上直接写文章？**
可以，在 GitHub 网页端编辑 `src/content/posts/*.md` 并提交。但 `docs/` 需要重新构建才会更新，所以要么本地跑一次 `npm run build` 再推送，要么加一个 GitHub Actions 工作流自动构建部署（见下方）。

**想在 push 后自动构建？**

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

然后把 Pages 的 Source 改成 **GitHub Actions**（与分支部署二选一，不要同时开启），并去掉仓库里的 `docs/` 目录（或加进 `.gitignore`）。

**中文搜索/标签筛选是怎么做的？**
构建时会输出 `docs/search.json`，列表页用纯前端 JS 过滤 DOM，不依赖服务端。

## 许可

站点代码可自由使用；示例文章与笔记内容采用 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh)。
发布前请替换 `site.config.json`、`src/content/pages/about.md` 以及示例文章中的占位信息。
