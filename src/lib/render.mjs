/**
 * 页面模板：把数据渲染成完整的 HTML 字符串。
 * 所有内部链接都经过 withBase()，因此仓库名带路径
 * （https://用户名.github.io/仓库名/）时也能正常工作。
 */

import { escapeHtml } from './markdown.mjs';

export function withBaseFactory(baseUrl = '') {
  const base = String(baseUrl || '').replace(/\/+$/, '');
  return (path = '/') => `${base}${path.startsWith('/') ? path : `/${path}`}`;
}

export function absoluteUrlFactory(config) {
  const withBase = withBaseFactory(config.baseUrl);
  const origin = String(config.url || '').replace(/\/+$/, '');
  return (path = '/') => `${origin}${withBase(path)}`;
}

const MONTHS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];

export function formatDate(value) {
  if (!value) return '';
  const text = String(value).slice(0, 10);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!match) return text;
  return `${match[1]} 年 ${Number(match[2])} 月 ${Number(match[3])} 日`;
}

export function formatShortDate(value) {
  if (!value) return '';
  const text = String(value).slice(0, 10);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!match) return text;
  return `${match[1]}.${match[2]}.${match[3]}`;
}

export function isoDate(value) {
  return String(value || '').slice(0, 10);
}

export function readingTime(markdown = '') {
  const text = String(markdown);
  const cjk = (text.match(/[\u3400-\u9fff\uf900-\ufaff]/g) || []).length;
  const words = (text.replace(/[\u3400-\u9fff\uf900-\ufaff]/g, ' ').match(/[A-Za-z0-9]+/g) || [])
    .length;
  const minutes = cjk / 350 + words / 220;
  return Math.max(1, Math.round(minutes || 1));
}

function tagChips(tags = [], withBase = (p) => p) {
  if (!tags || !tags.length) return '';
  return `<ul class="tags">${tags
    .map(
      (tag) =>
        `<li><a class="tag" href="${withBase(`/blog/?tag=${encodeURIComponent(tag)}`)}">${escapeHtml(
          tag
        )}</a></li>`
    )
    .join('')}</ul>`;
}

/* ------------------------------------------------------------------ */
/* 布局                                                                */
/* ------------------------------------------------------------------ */

export function layout({
  config,
  title,
  description = '',
  path = '/',
  bodyClass = '',
  content = '',
  ogType = 'website',
  extraHead = '',
  publishedTime = '',
}) {
  const withBase = withBaseFactory(config.baseUrl);
  const absolute = absoluteUrlFactory(config);
  const siteTitle = config.title || '我的站点';
  const fullTitle = title ? `${title} · ${siteTitle}` : siteTitle;
  const desc = description || config.description || '';
  const canonical = absolute(path);
  const nav = config.nav || [
    { label: '首页', path: '/' },
    { label: '博客', path: '/blog/' },
    { label: '论文', path: '/papers/' },
    { label: '关于', path: '/about/' },
  ];

  const isActive = (itemPath) =>
    itemPath === '/' ? path === '/' : path === itemPath || path.startsWith(itemPath);

  const navHtml = nav
    .map(
      (item) =>
        `<a class="nav-link${isActive(item.path) ? ' is-active' : ''}" href="${withBase(
          item.path
        )}"${isActive(item.path) ? ' aria-current="page"' : ''}>${escapeHtml(item.label)}</a>`
    )
    .join('');

  const socialLinks = [];
  if (config.social?.github) {
    socialLinks.push(
      `<a href="${escapeHtml(config.social.github)}" rel="noopener" target="_blank">GitHub</a>`
    );
  }
  if (config.social?.scholar) {
    socialLinks.push(
      `<a href="${escapeHtml(config.social.scholar)}" rel="noopener" target="_blank">Google Scholar</a>`
    );
  }
  if (config.social?.orcid) {
    socialLinks.push(
      `<a href="${escapeHtml(config.social.orcid)}" rel="noopener" target="_blank">ORCID</a>`
    );
  }
  if (config.email) {
    socialLinks.push(`<a href="mailto:${escapeHtml(config.email)}">邮箱</a>`);
  }
  socialLinks.push(`<a href="${withBase('/feed.xml')}">RSS</a>`);

  return `<!DOCTYPE html>
<html lang="${escapeHtml(config.lang || 'zh-CN')}" data-theme="auto">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(fullTitle)}</title>
<meta name="description" content="${escapeHtml(desc)}">
<meta name="author" content="${escapeHtml(config.author || '')}">
<link rel="canonical" href="${canonical}">
<meta property="og:site_name" content="${escapeHtml(siteTitle)}">
<meta property="og:type" content="${escapeHtml(ogType)}">
<meta property="og:title" content="${escapeHtml(title || siteTitle)}">
<meta property="og:description" content="${escapeHtml(desc)}">
<meta property="og:url" content="${canonical}">
${publishedTime ? `<meta property="article:published_time" content="${escapeHtml(publishedTime)}">` : ''}
<meta name="twitter:card" content="summary">
<meta name="theme-color" content="#4f46e5" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0b1020" media="(prefers-color-scheme: dark)">
<link rel="icon" href="${withBase('/assets/favicon.svg')}" type="image/svg+xml">
<link rel="stylesheet" href="${withBase('/assets/css/style.css')}">
<link rel="alternate" type="application/rss+xml" title="${escapeHtml(siteTitle)}" href="${withBase(
    '/feed.xml'
  )}">
<script>
  (function () {
    try {
      var saved = localStorage.getItem('theme');
      if (saved === 'light' || saved === 'dark') document.documentElement.dataset.theme = saved;
    } catch (error) {}
  })();
</script>
${extraHead}
</head>
<body class="${escapeHtml(bodyClass)}">
<a class="skip-link" href="#main">跳到正文</a>
<header class="site-header">
  <div class="container header-inner">
    <a class="brand" href="${withBase('/')}">
      <span class="brand-mark" aria-hidden="true">${
        escapeHtml((config.author || siteTitle).slice(0, 1))
      }</span>
      <span class="brand-text">${escapeHtml(siteTitle)}</span>
    </a>
    <nav class="site-nav" aria-label="主导航">${navHtml}</nav>
    <button class="theme-toggle" id="theme-toggle" type="button" aria-label="切换深色模式">
      <svg class="icon-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/></svg>
      <svg class="icon-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>
    </button>
  </div>
</header>
<main id="main" class="container">
${content}
</main>
<footer class="site-footer">
  <div class="container footer-inner">
    <p>© ${new Date().getFullYear()} ${escapeHtml(config.author || siteTitle)}。内容采用 CC BY-NC-SA 4.0 许可。</p>
    <p class="footer-links">${socialLinks.join('<span aria-hidden="true">·</span>')}</p>
    <p class="footer-note">${escapeHtml(config.footerNote || '由静态站点生成器构建，托管于 GitHub Pages。')}</p>
  </div>
</footer>
<script src="${withBase('/assets/js/site.js')}" defer></script>
</body>
</html>
`;
}

/* ------------------------------------------------------------------ */
/* 组件                                                                */
/* ------------------------------------------------------------------ */

function postListItem(post, withBase) {
  return `<article class="post-item" data-search="${escapeHtml(
    `${post.title} ${post.summary || ''} ${(post.tags || []).join(' ')}`
  )}">
  <div class="post-meta">
    <time datetime="${isoDate(post.date)}">${formatShortDate(post.date)}</time>
    <span class="dot" aria-hidden="true">·</span>
    <span>${readingTime(post.body)} 分钟</span>
  </div>
  <h3 class="post-title"><a href="${withBase(`/blog/${post.slug}/`)}">${escapeHtml(post.title)}</a></h3>
  ${post.summary ? `<p class="post-summary">${escapeHtml(post.summary)}</p>` : ''}
  ${tagChips(post.tags, withBase)}
</article>`;
}

function paperCard(paper, withBase, index) {
  const meta = [paper.authors, paper.venue].filter(Boolean).join(' · ');
  const links = [];
  if (paper.pdf) links.push(`<a class="chip-link" href="${escapeHtml(paper.pdf)}" target="_blank" rel="noopener">PDF</a>`);
  if (paper.arxiv) links.push(`<a class="chip-link" href="${escapeHtml(paper.arxiv)}" target="_blank" rel="noopener">arXiv</a>`);
  if (paper.doi) links.push(`<a class="chip-link" href="https://doi.org/${escapeHtml(paper.doi)}" target="_blank" rel="noopener">DOI</a>`);
  if (paper.code) links.push(`<a class="chip-link" href="${escapeHtml(paper.code)}" target="_blank" rel="noopener">代码</a>`);
  links.push(`<a class="chip-link chip-link--ghost" href="${withBase(`/papers/${paper.slug}/`)}">阅读笔记</a>`);

  return `<article class="paper-card" data-search="${escapeHtml(
    `${paper.title} ${paper.authors || ''} ${paper.venue || ''} ${paper.year || ''} ${(paper.tags || []).join(' ')}`
  )}">
  <div class="paper-index" aria-hidden="true">${String(index + 1).padStart(2, '0')}</div>
  <div class="paper-body">
    <div class="paper-facts">
      ${paper.year ? `<span class="year">${escapeHtml(String(paper.year))}</span>` : ''}
      ${meta ? `<span class="paper-meta">${escapeHtml(meta)}</span>` : ''}
    </div>
    <h3 class="paper-title"><a href="${withBase(`/papers/${paper.slug}/`)}">${escapeHtml(paper.title)}</a></h3>
    ${paper.summary ? `<p class="paper-summary">${escapeHtml(paper.summary)}</p>` : ''}
    ${tagChips(paper.tags, withBase)}
    <div class="paper-links">${links.join('')}</div>
  </div>
</article>`;
}

/* ------------------------------------------------------------------ */
/* 页面                                                                */
/* ------------------------------------------------------------------ */

export function renderHome({ config, posts, papers }) {
  const withBase = withBaseFactory(config.baseUrl);
  const latest = posts.slice(0, 4);
  const featured = papers.slice(0, 3);

  const content = `
<section class="hero">
  <p class="hero-eyebrow">${escapeHtml(config.role || '个人博客 · 文章与论文分享')}</p>
  <h1 class="hero-title">${escapeHtml(config.headline || config.title)}</h1>
  <p class="hero-lead">${escapeHtml(config.intro || config.description || '')}</p>
  <div class="hero-actions">
    <a class="button button--primary" href="${withBase('/blog/')}">阅读博客</a>
    <a class="button" href="${withBase('/papers/')}">浏览论文</a>
  </div>
</section>

<section class="section">
  <div class="section-head">
    <h2>最新文章</h2>
    <a class="section-more" href="${withBase('/blog/')}">全部文章 →</a>
  </div>
  <div class="post-list">
    ${latest.map((post) => postListItem(post, withBase)).join('\n')}
  </div>
</section>

<section class="section">
  <div class="section-head">
    <h2>论文分享</h2>
    <a class="section-more" href="${withBase('/papers/')}">全部论文 →</a>
  </div>
  <div class="paper-list">
    ${featured.map((paper, index) => paperCard(paper, withBase, index)).join('\n')}
  </div>
</section>
`;

  return layout({ config, title: '', description: config.description, path: '/', content });
}

export function renderBlogIndex({ config, posts, allTags }) {
  const withBase = withBaseFactory(config.baseUrl);
  const years = [...new Set(posts.map((post) => isoDate(post.date).slice(0, 4)))].filter(Boolean);

  // 按年份分组，组内保持时间倒序
  const grouped = years
    .map((year) => ({
      year,
      items: posts.filter((post) => isoDate(post.date).startsWith(year)),
    }))
    .filter((group) => group.items.length);

  const content = `
<header class="page-head">
  <p class="page-eyebrow">博客</p>
  <h1>全部文章</h1>
  <p class="page-lead">共 ${posts.length} 篇。记录学习、实验与思考。</p>
</header>

<div class="toolbar">
  <label class="search-box">
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
    <input type="search" id="filter-input" placeholder="搜索标题、摘要或标签…" autocomplete="off">
  </label>
  <div class="tag-filter" id="tag-filter">
    <button type="button" class="tag-pill is-active" data-tag="">全部</button>
    ${allTags
      .map((tag) => `<button type="button" class="tag-pill" data-tag="${escapeHtml(tag)}">${escapeHtml(tag)}</button>`)
      .join('')}
  </div>
</div>

<p class="empty-hint" id="empty-hint" hidden>没有匹配的文章，换个关键词试试。</p>

${grouped
  .map(
    (group) => `<section class="year-group">
  <h2 class="year-heading">${group.year}</h2>
  <div class="post-list">
    ${group.items.map((post) => postListItem(post, withBase)).join('\n')}
  </div>
</section>`
  )
  .join('\n')}
`;

  return layout({
    config,
    title: '博客',
    description: `全部文章，共 ${posts.length} 篇。`,
    path: '/blog/',
    content,
    bodyClass: 'page-blog',
  });
}

export function renderPost({ config, post, prev, next }) {
  const withBase = withBaseFactory(config.baseUrl);
  const navLinks = `
<nav class="post-nav" aria-label="上一篇下一篇">
  ${prev ? `<a class="post-nav-item" href="${withBase(`/blog/${prev.slug}/`)}"><span class="post-nav-label">← 较新</span><span class="post-nav-title">${escapeHtml(prev.title)}</span></a>` : '<span></span>'}
  ${next ? `<a class="post-nav-item post-nav-item--right" href="${withBase(`/blog/${next.slug}/`)}"><span class="post-nav-label">较旧 →</span><span class="post-nav-title">${escapeHtml(next.title)}</span></a>` : '<span></span>'}
</nav>`;

  const content = `
<article class="article">
  <header class="article-head">
    <a class="back-link" href="${withBase('/blog/')}">← 返回文章列表</a>
    <h1 class="article-title">${escapeHtml(post.title)}</h1>
    <div class="article-meta">
      <time datetime="${isoDate(post.date)}">${formatDate(post.date)}</time>
      <span class="dot" aria-hidden="true">·</span>
      <span>${readingTime(post.body)} 分钟阅读</span>
    </div>
    ${tagChips(post.tags, withBase)}
  </header>
  <div class="prose">
${post.html}
  </div>
  ${navLinks}
</article>
`;

  return layout({
    config,
    title: post.title,
    description: post.summary || '',
    path: `/blog/${post.slug}/`,
    content,
    ogType: 'article',
    publishedTime: isoDate(post.date),
    bodyClass: 'page-post',
  });
}

export function renderPapersIndex({ config, papers, allTags }) {
  const withBase = withBaseFactory(config.baseUrl);
  const content = `
<header class="page-head">
  <p class="page-eyebrow">论文</p>
  <h1>论文与阅读笔记</h1>
  <p class="page-lead">共 ${papers.length} 条。收录我读过的论文、可复现的实现与整理后的笔记。</p>
</header>

<div class="toolbar">
  <label class="search-box">
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
    <input type="search" id="filter-input" placeholder="搜索标题、作者、会议或标签…" autocomplete="off">
  </label>
  <div class="tag-filter" id="tag-filter">
    <button type="button" class="tag-pill is-active" data-tag="">全部</button>
    ${allTags
      .map((tag) => `<button type="button" class="tag-pill" data-tag="${escapeHtml(tag)}">${escapeHtml(tag)}</button>`)
      .join('')}
  </div>
</div>

<p class="empty-hint" id="empty-hint" hidden>没有匹配的论文，换个关键词试试。</p>

<div class="paper-list">
  ${papers.map((paper, index) => paperCard(paper, withBase, index)).join('\n')}
</div>
`;

  return layout({
    config,
    title: '论文',
    description: `论文与阅读笔记，共 ${papers.length} 条。`,
    path: '/papers/',
    content,
    bodyClass: 'page-papers',
  });
}

export function renderPaper({ config, paper, siblings }) {
  const withBase = withBaseFactory(config.baseUrl);
  const links = [];
  if (paper.pdf) links.push(`<a class="button" href="${escapeHtml(paper.pdf)}" target="_blank" rel="noopener">PDF 原文</a>`);
  if (paper.arxiv) links.push(`<a class="button" href="${escapeHtml(paper.arxiv)}" target="_blank" rel="noopener">arXiv</a>`);
  if (paper.doi) links.push(`<a class="button" href="https://doi.org/${escapeHtml(paper.doi)}" target="_blank" rel="noopener">DOI</a>`);
  if (paper.code) links.push(`<a class="button" href="${escapeHtml(paper.code)}" target="_blank" rel="noopener">代码</a>`);

  const facts = [
    ['作者', paper.authors],
    ['发表', [paper.venue, paper.year].filter(Boolean).join(', ')],
    ['标签', (paper.tags || []).join('、')],
  ].filter(([, value]) => value);

  const content = `
<article class="article article--paper">
  <header class="article-head">
    <a class="back-link" href="${withBase('/papers/')}">← 返回论文列表</a>
    <h1 class="article-title">${escapeHtml(paper.title)}</h1>
    <dl class="paper-facts-list">
      ${facts.map(([label, value]) => `<div><dt>${label}</dt><dd>${escapeHtml(String(value))}</dd></div>`).join('')}
    </dl>
    ${links.length ? `<div class="paper-actions">${links.join('')}</div>` : ''}
  </header>

  ${
    paper.summary
      ? `<div class="paper-abstract"><h2>一句话概括</h2><p>${escapeHtml(paper.summary)}</p></div>`
      : ''
  }

  <div class="prose">
${paper.html}
  </div>

  ${
    siblings.length
      ? `<aside class="related"><h2>相关论文</h2><ul>${siblings
          .map(
            (item) =>
              `<li><a href="${withBase(`/papers/${item.slug}/`)}">${escapeHtml(item.title)}</a> <span class="muted">${escapeHtml(String(item.year || ''))}</span></li>`
          )
          .join('')}</ul></aside>`
      : ''
  }
</article>
`;

  return layout({
    config,
    title: paper.title,
    description: paper.summary || `论文阅读笔记：${paper.title}`,
    path: `/papers/${paper.slug}/`,
    content,
    ogType: 'article',
    bodyClass: 'page-paper',
  });
}

export function renderAbout({ config, html, title }) {
  const content = `
<article class="article">
  <header class="article-head">
    <p class="page-eyebrow">关于</p>
    <h1 class="article-title">${escapeHtml(title || '关于我')}</h1>
  </header>
  <div class="prose">
${html}
  </div>
</article>
`;
  return layout({ config, title: title || '关于', description: '关于这个站点与作者。', path: '/about/', content });
}

export function render404({ config }) {
  const withBase = withBaseFactory(config.baseUrl);
  const content = `
<section class="hero hero--small">
  <p class="hero-eyebrow">404</p>
  <h1 class="hero-title">这一页不存在</h1>
  <p class="hero-lead">链接可能已经失效，或者文章被重命名了。</p>
  <div class="hero-actions">
    <a class="button button--primary" href="${withBase('/')}">回到首页</a>
    <a class="button" href="${withBase('/blog/')}">看看博客</a>
  </div>
</section>
`;
  return layout({ config, title: '页面不存在', description: '404', path: '/404.html', content });
}

/* ------------------------------------------------------------------ */
/* 订阅与索引                                                          */
/* ------------------------------------------------------------------ */

function rfc822(date) {
  const value = new Date(`${isoDate(date) || '1970-01-01'}T00:00:00+08:00`);
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const pad = (n) => String(n).padStart(2, '0');
  return `${days[value.getUTCDay()]}, ${pad(value.getUTCDate())} ${months[value.getUTCMonth()]} ${value.getUTCFullYear()} ${pad(value.getUTCHours())}:${pad(value.getUTCMinutes())}:00 +0800`;
}

export function renderFeed({ config, posts }) {
  const absolute = absoluteUrlFactory(config);
  const items = posts
    .slice(0, 20)
    .map(
      (post) => `    <item>
      <title>${escapeHtml(post.title)}</title>
      <link>${absolute(`/blog/${post.slug}/`)}</link>
      <guid isPermaLink="true">${absolute(`/blog/${post.slug}/`)}</guid>
      <pubDate>${rfc822(post.date)}</pubDate>
      <description>${escapeHtml(post.summary || '')}</description>
    </item>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeHtml(config.title || '')}</title>
    <link>${absolute('/')}</link>
    <description>${escapeHtml(config.description || '')}</description>
    <language>${escapeHtml(config.lang || 'zh-CN')}</language>
    <atom:link href="${absolute('/feed.xml')}" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>
`;
}

export function renderSitemap({ config, paths }) {
  const absolute = absoluteUrlFactory(config);
  const urls = paths
    .map(
      (item) => `  <url>
    <loc>${absolute(item.path)}</loc>${
      item.lastmod ? `\n    <lastmod>${item.lastmod}</lastmod>` : ''
    }
  </url>`
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

export function renderSearchIndex({ config, posts, papers }) {
  const withBase = withBaseFactory(config.baseUrl);
  const entries = [
    ...posts.map((post) => ({
      type: '文章',
      title: post.title,
      url: withBase(`/blog/${post.slug}/`),
      date: isoDate(post.date),
      summary: post.summary || '',
      tags: post.tags || [],
    })),
    ...papers.map((paper) => ({
      type: '论文',
      title: paper.title,
      url: withBase(`/papers/${paper.slug}/`),
      date: String(paper.year || ''),
      summary: paper.summary || '',
      tags: paper.tags || [],
    })),
  ];
  return `${JSON.stringify({ entries }, null, 2)}\n`;
}

export { MONTHS };
