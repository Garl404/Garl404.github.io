/**
 * 页面模板（GitHub 风格）。
 *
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

/* ------------------------------------------------------------------ */
/* 图标（16px 线性图标，参考 octicon 的视觉重量）                        */
/* ------------------------------------------------------------------ */

const ICON_PATHS = {
  home: '<path d="M2.5 7.2 8 2.5l5.5 4.7M4 6.5V13h8V6.5"/>',
  book: '<path d="M3 3.5h4a2 2 0 0 1 2 2V13a1.6 1.6 0 0 0-1.6-1.6H3zM13 3.5H9a2 2 0 0 0-2 2V13a1.6 1.6 0 0 1 1.6-1.6H13z"/>',
  repo: '<path d="M3.5 3.5h7l2 2v7h-9z"/><path d="M5.5 3.5v9M8 8h2.5"/>',
  person: '<circle cx="8" cy="5.6" r="2.4"/><path d="M3.2 13.2c.5-2.2 2.4-3.5 4.8-3.5s4.3 1.3 4.8 3.5"/>',
  star: '<path d="m8 2.6 1.7 3.5 3.8.5-2.8 2.7.7 3.8L8 11.3l-3.4 1.8.7-3.8L2.5 6.6l3.8-.5z"/>',
  mail: '<rect x="2.5" y="4" width="11" height="8" rx="1.2"/><path d="m3 4.6 5 3.6 5-3.6"/>',
  location: '<path d="M8 14s4.2-4 4.2-6.6A4.2 4.2 0 0 0 3.8 7.4C3.8 10 8 14 8 14z"/><circle cx="8" cy="7.3" r="1.5"/>',
  link: '<path d="M6.4 9.6 9.6 6.4M6.9 4.6l1-1a2.4 2.4 0 0 1 3.4 3.4l-1 1M9.1 11.4l-1 1a2.4 2.4 0 0 1-3.4-3.4l1-1"/>',
  search: '<circle cx="7.2" cy="7.2" r="4.2"/><path d="m10.4 10.4 3 3"/>',
  sun: '<circle cx="8" cy="8" r="3"/><path d="M8 1.8v1.4M8 12.8v1.4M1.8 8h1.4M12.8 8h1.4M3.6 3.6l1 1M11.4 11.4l1 1M12.4 3.6l-1 1M4.6 11.4l-1 1"/>',
  moon: '<path d="M13 9.4A5.4 5.4 0 0 1 6.6 3 5.6 5.6 0 1 0 13 9.4z"/>',
  arrow: '<path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5"/>',
  tag: '<path d="M8.4 2.6H13v4.6l-5.8 5.8-4.6-4.6z"/><circle cx="10.8" cy="4.9" r=".9"/>',
  chevron: '<path d="m6 4 4 4-4 4"/>',
  calendar: '<rect x="2.5" y="3.5" width="11" height="10" rx="1.4"/><path d="M2.5 6.5h11M5.5 2.2v2.4M10.5 2.2v2.4"/>',
  commit: '<circle cx="8" cy="8" r="2.2"/><path d="M8 2v3.6M8 10.4V14"/>',
  file: '<path d="M4 2.2h5l3 3v8.6H4z"/><path d="M9 2.2v3h3"/>',
  download: '<path d="M8 2.6v7.6M4.9 7.2 8 10.3l3.1-3.1"/><path d="M2.9 12.6h10.2"/>',
};

function icon(name, className = '') {
  const path = ICON_PATHS[name] || ICON_PATHS.book;
  return `<svg class="icon${className ? ` ${className}` : ''}" viewBox="0 0 16 16" aria-hidden="true" focusable="false">${path}</svg>`;
}

/* 标签配色：模拟 GitHub 语言的彩色圆点 */
const TAG_COLORS = ['#58a6ff', '#3fb950', '#bc8cff', '#d29922', '#ff7b72', '#79c0ff', '#56d364', '#ffa657'];

function tagColor(tag = '') {
  let hash = 0;
  for (let i = 0; i < tag.length; i++) hash = (hash * 31 + tag.charCodeAt(i)) % 9973;
  return TAG_COLORS[hash % TAG_COLORS.length];
}

function labelChips(tags = [], withBase = (p) => p, { link = true } = {}) {
  if (!tags || !tags.length) return '';
  return `<div class="topics">${tags
    .map((tag) => {
      const text = `<span class="topic-dot" style="background:${tagColor(tag)}"></span>${escapeHtml(tag)}`;
      return link
        ? `<a class="topic" href="${withBase(`/blog/?tag=${encodeURIComponent(tag)}`)}">${text}</a>`
        : `<span class="topic">${text}</span>`;
    })
    .join('')}</div>`;
}

/* ------------------------------------------------------------------ */
/* 头像：深色 / 浅色两套图，按当前主题切换                              */
/* ------------------------------------------------------------------ */

const FALLBACK_AVATAR = '/assets/avatar.png';

function avatarSources(config) {
  const value = config.avatar;
  if (value && typeof value === 'object') {
    const fallback = value.light || value.dark || config.avatarIcon || FALLBACK_AVATAR;
    return { light: value.light || fallback, dark: value.dark || fallback };
  }
  const single = value || FALLBACK_AVATAR;
  return { light: single, dark: single };
}

/**
 * 头像（圆形）：同时输出深浅两张图，由 CSS 按 data-theme 切换。
 * --avatar-size 控制顶栏/页脚这类固定尺寸的场景；资料卡用 100% 宽度。
 */
function avatarStack(config, { size = 24, className = '', alt = '' } = {}) {
  const withBase = withBaseFactory(config.baseUrl);
  const { light, dark } = avatarSources(config);
  return `<span class="avatar-stack${className ? ` ${className}` : ''}" style="--avatar-size:${size}px">
      <img class="avatar-img avatar-img--light" src="${withBase(
        light
      )}" alt="${escapeHtml(alt)}" width="${size}" height="${size}" decoding="async">
      <img class="avatar-img avatar-img--dark" src="${withBase(
        dark
      )}" alt="" aria-hidden="true" width="${size}" height="${size}" decoding="async">
    </span>`;
}

/* ------------------------------------------------------------------ */
/* 布局                                                                */
/* ------------------------------------------------------------------ */

const TAB_ICONS = {
  '/': 'home',
  '/blog/': 'book',
  '/papers/': 'repo',
  '/files/': 'file',
  '/about/': 'person',
};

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
    { label: '概述', path: '/' },
    { label: '博客', path: '/blog/' },
    { label: '论文', path: '/papers/' },
    { label: '文件', path: '/files/' },
    { label: '关于', path: '/about/' },
  ];

  const isActive = (itemPath) =>
    itemPath === '/' ? path === '/' : path === itemPath || path.startsWith(itemPath);

  const tabsHtml = nav
    .map((item) => {
      const active = isActive(item.path);
      return `<a class="gh-tab${active ? ' is-active' : ''}" href="${withBase(item.path)}" title="${escapeHtml(
        item.label
      )}" aria-label="${escapeHtml(item.label)}"${
        active ? ' aria-current="page"' : ''
      }>${icon(TAB_ICONS[item.path] || 'book')}<span>${escapeHtml(item.label)}</span></a>`;
    })
    .join('');

  const footerLinks = [`<a href="${withBase('/feed.xml')}">RSS</a>`];
  if (config.social?.github) {
    footerLinks.unshift(
      `<a href="${escapeHtml(config.social.github)}" rel="noopener" target="_blank">GitHub</a>`
    );
  }
  if (config.email) {
    footerLinks.push(`<a href="mailto:${escapeHtml(config.email)}">邮箱</a>`);
  }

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
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0d1117" media="(prefers-color-scheme: dark)">
<link rel="icon" href="${withBase('/assets/avatar.png')}" type="image/png">
<link rel="apple-touch-icon" href="${withBase('/assets/avatar.png')}">
<link rel="stylesheet" href="${withBase('/assets/css/style.css')}">
<link rel="alternate" type="application/rss+xml" title="${escapeHtml(siteTitle)}" href="${withBase('/feed.xml')}">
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
<div class="ambient" aria-hidden="true"></div>

<header class="gh-header">
  <div class="gh-header-inner">
    <a class="gh-brand" href="${withBase('/')}" aria-label="${escapeHtml(siteTitle)} 首页">
      ${avatarStack(config, { size: 24, className: 'gh-mark', alt: '' })}
      <span class="gh-brand-name">${escapeHtml(config.author || siteTitle)}</span>
    </a>

    <nav class="gh-tabs" aria-label="主导航">${tabsHtml}</nav>

    <form class="gh-search" action="${withBase('/blog/')}" method="get" role="search">
      ${icon('search')}
      <input type="search" name="q" placeholder="搜索文章与论文" aria-label="搜索文章与论文" autocomplete="off">
      <kbd>/</kbd>
    </form>

    <button class="icon-button theme-toggle" type="button" aria-label="切换深色模式">
      <span class="icon-sun">${icon('sun')}</span>
      <span class="icon-moon">${icon('moon')}</span>
    </button>
  </div>
</header>

<main id="main" class="page ${escapeHtml(bodyClass)}">
${content}
</main>

<footer class="gh-footer">
  <div class="gh-footer-inner">
    <p class="gh-footer-left">
      ${avatarStack(config, { size: 16, className: 'footer-mark', alt: '' })}
      © ${new Date().getFullYear()} ${escapeHtml(config.author || siteTitle)}
    </p>
    <p class="gh-footer-links">${footerLinks.join('<span class="sep">·</span>')}</p>
    <p class="gh-footer-note">${escapeHtml(config.footerNote || '静态构建，托管于 GitHub Pages')}</p>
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

function repoCard(paper, withBase) {
  const topics = labelChips((paper.tags || []).slice(0, 3), withBase, { link: false });
  const year = paper.year ? `<span class="repo-meta-item">${escapeHtml(paper.year)}</span>` : '';
  const venue = paper.venue ? `<span class="repo-meta-item">${escapeHtml(paper.venue)}</span>` : '';

  return `<article class="repo-card">
  <div class="repo-card-head">
    ${icon('repo', 'repo-icon')}
    <h3 class="repo-name"><a href="${withBase(`/papers/${paper.slug}/`)}">${escapeHtml(
    paper.title
  )}</a></h3>
    <span class="repo-pill">论文</span>
  </div>
  ${paper.summary ? `<p class="repo-desc">${escapeHtml(paper.summary)}</p>` : ''}
  ${topics}
  <div class="repo-foot">
    <span class="repo-meta-item"><span class="lang-dot" style="background:${tagColor(
      (paper.tags || [])[0] || 'note'
    )}"></span>${escapeHtml((paper.tags || [])[0] || '笔记')}</span>
    ${venue}${year}
    <a class="repo-link" href="${withBase(`/papers/${paper.slug}/`)}">阅读笔记 ${icon('arrow')}</a>
  </div>
</article>`;
}

function postRow(post, withBase, index) {
  const tags = post.tags || [];
  return `<article class="list-row" data-search="${escapeHtml(
    `${post.title} ${post.summary || ''} ${tags.join(' ')}`
  )}">
  <div class="list-row-main">
    <h3 class="list-row-title">
      ${icon('book', 'list-row-icon')}
      <a href="${withBase(`/blog/${post.slug}/`)}">${escapeHtml(post.title)}</a>
      ${index === 0 ? '<span class="pill pill--fresh">最新</span>' : ''}
    </h3>
    ${post.summary ? `<p class="list-row-desc">${escapeHtml(post.summary)}</p>` : ''}
    <div class="list-row-meta">
      ${tags
        .slice(0, 3)
        .map(
          (tag) =>
            `<a class="topic topic--sm" href="${withBase(
              `/blog/?tag=${encodeURIComponent(tag)}`
            )}"><span class="topic-dot" style="background:${tagColor(tag)}"></span>${escapeHtml(
              tag
            )}</a>`
        )
        .join('')}
      <span class="list-row-dot">·</span>
      <span>${readingTime(post.body)} 分钟</span>
    </div>
  </div>
  <div class="list-row-side">
    <time datetime="${isoDate(post.date)}">${formatShortDate(post.date)}</time>
  </div>
</article>`;
}

const KIND_ICONS = { 文章: 'book', 笔记: 'repo', 文件: 'file', 迭代: 'commit' };
const KIND_CLASS = { 文章: 'post', 笔记: 'note', 文件: 'file', 迭代: 'commit' };

function activityItem(item, withBase) {
  const title = item.url
    ? `<a class="activity-title" href="${withBase(item.url)}">${escapeHtml(item.title)}</a>`
    : `<span class="activity-title">${escapeHtml(item.title)}</span>`;

  return `<li class="activity-item">
  <span class="activity-icon">${icon(KIND_ICONS[item.kind] || 'book')}</span>
  <div class="activity-body">
    ${title}
    <span class="kind kind--${KIND_CLASS[item.kind] || 'post'}">${escapeHtml(item.kind)}</span>
    <span class="activity-meta">${formatShortDate(item.date)}</span>
  </div>
</li>`;
}

export function renderHeatmap(heat) {
  const months = heat.months
    .filter((month) => month.label)
    .map(
      (month) =>
        `<span class="heat-month" style="width:${month.weeks * 14 - 3}px">${escapeHtml(month.label)}</span>`
    )
    .join('');

  const weeks = heat.weeks
    .map(
      (week) =>
        `<div class="heat-week">${week
          .map((day) => {
            if (!day.date) return '<span class="heat-cell" data-level="0"></span>';
            const detail = day.kinds.length
              ? `（${day.kinds.map(([kind, count]) => `${kind} ${count}`).join(' · ')}）`
              : '';
            const label = day.count
              ? `${day.date} · ${day.count} 次贡献${detail}`
              : `${day.date} · 没有贡献`;
            return `<span class="heat-cell" data-level="${day.level}" title="${escapeHtml(
              label
            )}"></span>`;
          })
          .join('')}</div>`
    )
    .join('');

  const breakdown = Object.entries(heat.kindTotals)
    .filter(([, count]) => count > 0)
    .map(([kind, count]) => `${kind} ${count}`)
    .join(' · ');

  return `<div class="heat">
  <div class="heat-body">
    <div class="heat-weekdays"><span>一</span><span>三</span><span>五</span></div>
    <div class="heat-scroll">
      <div class="heat-months">${months}</div>
      <div class="heat-grid" role="img" aria-label="过去一年的贡献热力图，共 ${
        heat.total
      } 次${breakdown ? `：${breakdown}` : ''}">${weeks}</div>
    </div>
  </div>
  <div class="heat-legend">
    <span>更少</span>
    ${[0, 1, 2, 3, 4]
      .map((level) => `<span class="heat-cell" data-level="${level}"></span>`)
      .join('')}
    <span>更多</span>
  </div>
</div>
${breakdown ? `<p class="heat-note">过去 53 周：${escapeHtml(breakdown)}</p>` : ''}`;
}

/* ------------------------------------------------------------------ */
/* 页面                                                                */
/* ------------------------------------------------------------------ */

export function renderHome({ config, posts, papers, files, heat, stats, activity }) {
  const withBase = withBaseFactory(config.baseUrl);
  const pinned = papers.slice(0, 4);
  const allTags = [
    ...new Set([...posts, ...papers].flatMap((item) => item.tags || [])),
  ].slice(0, 8);

  const metaItems = [];
  if (config.location) metaItems.push(`<li>${icon('location')}${escapeHtml(config.location)}</li>`);
  if (config.email)
    metaItems.push(
      `<li>${icon('mail')}<a href="mailto:${escapeHtml(config.email)}">${escapeHtml(config.email)}</a></li>`
    );
  if (config.social?.github)
    metaItems.push(
      `<li>${icon('link')}<a href="${escapeHtml(config.social.github)}" rel="noopener" target="_blank">github.com/${escapeHtml(
        String(config.handle || config.social.github.split('/').pop() || '')
      )}</a></li>`
    );
  if (config.social?.scholar)
    metaItems.push(
      `<li>${icon('link')}<a href="${escapeHtml(config.social.scholar)}" rel="noopener" target="_blank">Google Scholar</a></li>`
    );

  const statCells = [
    ['文章', stats['文章'] || 0, 'book'],
    ['笔记', stats['笔记'] || 0, 'repo'],
    ['文件', stats['文件'] || 0, 'file'],
    ['迭代', stats['迭代'] || 0, 'commit'],
  ]
    .map(
      ([label, value, glyph]) =>
        `<span>${icon(glyph)}<strong>${value}</strong> ${label}</span>`
    )
    .join('');

  const content = `
<div class="profile">
  <aside class="profile-side">
    <div class="avatar-wrap">
      ${avatarStack(config, {
        size: 280,
        className: 'avatar-stack--profile',
        alt: config.author || '头像',
      })}
    </div>
    <h1 class="profile-name">${escapeHtml(config.author || config.title || '')}</h1>
    <p class="profile-handle">${escapeHtml(config.handle || '')}</p>
    <p class="profile-bio">${escapeHtml(config.bio || config.intro || '')}</p>
    <a class="btn btn--primary btn--block" href="${withBase('/blog/')}">阅读博客</a>
    <p class="profile-stats">${statCells}</p>
    <ul class="meta-list">${metaItems.join('')}</ul>
    ${
      allTags.length
        ? `<div class="profile-tags"><h2>常用标签</h2>${labelChips(allTags, withBase, {
            link: true,
          })}</div>`
        : ''
    }
  </aside>

  <div class="profile-main">
    <section class="section">
      <div class="section-head">
        <h2 class="section-title">${icon('repo')}热门资料库</h2>
        <a class="section-link" href="${withBase('/papers/')}">查看全部论文 ${icon('arrow')}</a>
      </div>
      <div class="repo-grid">
        ${pinned.map((paper) => repoCard(paper, withBase)).join('\n')}
      </div>
    </section>

    <section class="section">
      <div class="section-head">
        <h2 class="section-title"><span class="heat-count">${heat.total}</span> 次贡献在过去一年里</h2>
        <a class="section-link" href="${withBase('/files/')}">上传的文件 ${icon('arrow')}</a>
      </div>
      ${renderHeatmap(heat)}
    </section>

    <section class="section">
      <div class="section-head">
        <h2 class="section-title">${icon('calendar')}贡献活动</h2>
        <span class="section-hint">文章 · 文件 · 迭代</span>
      </div>
      <ul class="activity">
        ${activity.map((item) => activityItem(item, withBase)).join('\n')}
      </ul>
    </section>
  </div>
</div>
`;

  return layout({
    config,
    title: '',
    description: config.description,
    path: '/',
    content,
    bodyClass: 'page-home',
  });
}

export function renderBlogIndex({ config, posts, allTags }) {
  const withBase = withBaseFactory(config.baseUrl);
  const years = [...new Set(posts.map((post) => isoDate(post.date).slice(0, 4)))].filter(Boolean);

  const grouped = years
    .map((year) => ({
      year,
      items: posts.filter((post) => isoDate(post.date).startsWith(year)),
    }))
    .filter((group) => group.items.length);

  let index = 0;

  const content = `
<header class="doc-head">
  <h1 class="doc-title">${icon('book')}全部文章</h1>
  <p class="doc-lead">共 ${posts.length} 篇。记录学习、实验与思考。</p>
</header>

<div class="toolbar">
  <label class="search-field">
    ${icon('search')}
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
  <div class="list">
    ${group.items
      .map((post) => {
        const row = postRow(post, withBase, index);
        index += 1;
        return row;
      })
      .join('\n')}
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
  const pager = `
<nav class="pager" aria-label="上一篇下一篇">
  ${
    prev
      ? `<a class="pager-item" href="${withBase(`/blog/${prev.slug}/`)}"><span class="pager-label">← 较新</span><span class="pager-title">${escapeHtml(prev.title)}</span></a>`
      : '<span></span>'
  }
  ${
    next
      ? `<a class="pager-item pager-item--right" href="${withBase(`/blog/${next.slug}/`)}"><span class="pager-label">较旧 →</span><span class="pager-title">${escapeHtml(next.title)}</span></a>`
      : '<span></span>'
  }
</nav>`;

  const content = `
<article class="doc">
  <header class="doc-head">
    <a class="crumb" href="${withBase('/blog/')}">${icon('book')}文章</a>
    <h1 class="doc-title">${escapeHtml(post.title)}</h1>
    <div class="doc-meta">
      <time datetime="${isoDate(post.date)}">${formatDate(post.date)}</time>
      <span class="sep">·</span>
      <span>${readingTime(post.body)} 分钟阅读</span>
    </div>
    ${labelChips(post.tags, withBase)}
  </header>
  <div class="markdown-body">
${post.html}
  </div>
  ${pager}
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
<header class="doc-head">
  <h1 class="doc-title">${icon('repo')}论文与阅读笔记</h1>
  <p class="doc-lead">共 ${papers.length} 条。收录我读过的论文、可复现的实现与整理后的笔记。</p>
</header>

<div class="toolbar">
  <label class="search-field">
    ${icon('search')}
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

<div class="repo-grid repo-grid--papers">
  ${papers.map((paper) => repoCard(paper, withBase)).join('\n')}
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
  const actions = [];
  if (paper.pdf)
    actions.push(`<a class="btn" href="${escapeHtml(paper.pdf)}" target="_blank" rel="noopener">PDF 原文</a>`);
  if (paper.arxiv)
    actions.push(`<a class="btn" href="${escapeHtml(paper.arxiv)}" target="_blank" rel="noopener">arXiv</a>`);
  if (paper.doi)
    actions.push(`<a class="btn" href="https://doi.org/${escapeHtml(paper.doi)}" target="_blank" rel="noopener">DOI</a>`);
  if (paper.code)
    actions.push(`<a class="btn" href="${escapeHtml(paper.code)}" target="_blank" rel="noopener">代码</a>`);

  const facts = [
    ['作者', paper.authors],
    ['发表', [paper.venue, paper.year].filter(Boolean).join(', ')],
  ].filter(([, value]) => value);

  const content = `
<article class="doc">
  <header class="doc-head">
    <a class="crumb" href="${withBase('/papers/')}">${icon('repo')}论文</a>
    <div class="doc-repo-head">
      ${icon('repo', 'doc-repo-icon')}
      <h1 class="doc-title">${escapeHtml(paper.title)}</h1>
      <span class="repo-pill">论文</span>
    </div>
    ${paper.summary ? `<p class="doc-lead">${escapeHtml(paper.summary)}</p>` : ''}
    ${labelChips(paper.tags, withBase, { link: false })}
    ${actions.length ? `<div class="doc-actions">${actions.join('')}</div>` : ''}
  </header>

  <dl class="facts">
    ${facts.map(([label, value]) => `<div class="fact"><dt>${label}</dt><dd>${escapeHtml(String(value))}</dd></div>`).join('')}
  </dl>

  <div class="markdown-body">
${paper.html}
  </div>

  ${
    siblings.length
      ? `<aside class="related">
    <h2>${icon('repo')}相关笔记</h2>
    <ul>${siblings
      .map(
        (item) =>
          `<li><a href="${withBase(`/papers/${item.slug}/`)}">${escapeHtml(item.title)}</a><span class="muted">${escapeHtml(String(item.year || ''))}</span></li>`
      )
      .join('')}</ul>
  </aside>`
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

export function renderFilesIndex({ config, files, allTags }) {
  const withBase = withBaseFactory(config.baseUrl);

  const rows = files
    .map((file) => {
      const href = file.href
        ? file.href.startsWith('/')
          ? withBase(file.href)
          : file.href
        : '';
      const ext = (file.href.split('.').pop() || file.kind || 'FILE').slice(0, 5).toUpperCase();
      const meta = [
        `<span class="kind kind--file">${escapeHtml(file.kind)}</span>`,
        file.size ? `<span>${escapeHtml(file.size)}</span>` : '',
        file.date ? `<time datetime="${isoDate(file.date)}">${formatShortDate(file.date)}</time>` : '',
        ...(file.tags || []).map(
          (tag) =>
            `<a class="topic topic--sm" href="${withBase(
              `/files/?tag=${encodeURIComponent(tag)}`
            )}"><span class="topic-dot" style="background:${tagColor(tag)}"></span>${escapeHtml(tag)}</a>`
        ),
      ]
        .filter(Boolean)
        .join('');

      return `<article class="file-row" id="${escapeHtml(file.slug)}" data-search="${escapeHtml(
        `${file.title} ${file.summary || ''} ${(file.tags || []).join(' ')}`
      )}">
    <span class="file-badge" aria-hidden="true">${escapeHtml(ext)}</span>
    <div class="file-main">
      <h3 class="file-title">${
        href
          ? `<a href="${escapeHtml(href)}">${escapeHtml(file.title)}</a>`
          : escapeHtml(file.title)
      }</h3>
      ${file.summary ? `<p class="file-desc">${escapeHtml(file.summary)}</p>` : ''}
      <div class="file-meta">${meta}</div>
    </div>
    ${
      href
        ? `<a class="btn btn--download" href="${escapeHtml(href)}" download>${icon('download')}下载</a>`
        : '<span class="btn btn--disabled">未上传</span>'
    }
  </article>`;
    })
    .join('\n');

  const content = `
<header class="doc-head">
  <h1 class="doc-title">${icon('file')}文件</h1>
  <p class="doc-lead">共 ${files.length} 个。论文 PDF、幻灯片、数据集说明，以及各种不适合写成文章的附件。</p>
</header>

${
  files.length
    ? `<div class="toolbar">
  <label class="search-field">
    ${icon('search')}
    <input type="search" id="filter-input" placeholder="搜索文件名或标签…" autocomplete="off">
  </label>
  ${
    allTags.length
      ? `<div class="tag-filter" id="tag-filter">
    <button type="button" class="tag-pill is-active" data-tag="">全部</button>
    ${allTags
      .map((tag) => `<button type="button" class="tag-pill" data-tag="${escapeHtml(tag)}">${escapeHtml(tag)}</button>`)
      .join('')}
  </div>`
      : ''
  }
</div>

<p class="empty-hint" id="empty-hint" hidden>没有匹配的文件，换个关键词试试。</p>

<div class="file-list">
${rows}
</div>`
    : `<div class="empty-state">
  <p>还没有上传任何文件。</p>
  <p class="muted">把文件放到 <code>src/assets/files/</code>，然后在 <code>src/content/files/</code> 建一条记录，就能出现在这里。</p>
</div>`
}

<aside class="files-help">
  <h2>${icon('file')}怎么上传</h2>
  <ol>
    <li>把 PDF / PPT / ZIP 放进 <code>src/assets/files/</code></li>
    <li>在 <code>src/content/files/</code> 新建一个 <code>.md</code>，写上 <code>title</code>、<code>date</code>、<code>kind</code>、<code>size</code> 和 <code>href</code></li>
    <li>执行 <code>npm run build</code>，文件页和首页的贡献热力图会一起更新</li>
  </ol>
</aside>
`;

  return layout({
    config,
    title: '文件',
    description: `文件下载，共 ${files.length} 个。`,
    path: '/files/',
    content,
    bodyClass: 'page-files',
  });
}

export function renderAbout({ config, html, title }) {
  const content = `
<article class="doc">
  <header class="doc-head">
    <a class="crumb" href="${withBaseFactory(config.baseUrl)('/')}">${icon('person')}关于</a>
    <h1 class="doc-title">${escapeHtml(title || '关于我')}</h1>
  </header>
  <div class="markdown-body">
${html}
  </div>
</article>
`;
  return layout({
    config,
    title: title || '关于',
    description: '关于这个站点与作者。',
    path: '/about/',
    content,
  });
}

export function render404({ config }) {
  const withBase = withBaseFactory(config.baseUrl);
  const content = `
<section class="notfound">
  <p class="notfound-code">404</p>
  <h1 class="doc-title">这一页不存在</h1>
  <p class="doc-lead">链接可能已经失效，或者文章被重命名了。</p>
  <div class="doc-actions">
    <a class="btn btn--primary" href="${withBase('/')}">回到首页</a>
    <a class="btn" href="${withBase('/blog/')}">看看博客</a>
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

export function renderSearchIndex({ config, posts, papers, files = [] }) {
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
    ...files.map((file) => ({
      type: '文件',
      title: file.title,
      url: withBase(`/files/#${file.slug}`),
      date: isoDate(file.date),
      summary: file.summary || '',
      tags: file.tags || [],
    })),
  ];
  return `${JSON.stringify({ entries }, null, 2)}\n`;
}
