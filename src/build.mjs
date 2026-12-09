#!/usr/bin/env node
/**
 * 构建脚本：读取 src/content 下的 Markdown，输出静态站点到 docs/。
 *
 *   node src/build.mjs            正常构建（贡献统计包含 git 提交）
 *   node src/build.mjs --drafts   连同 draft: true 的条目一起构建
 *   node src/build.mjs --no-git   不统计 git 提交，只按内容计算贡献
 */

import { promises as fs } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { parseFrontMatter } from './lib/frontmatter.mjs';
import { renderMarkdown, plainText } from './lib/markdown.mjs';
import {
  renderHome,
  renderBlogIndex,
  renderPost,
  renderPapersIndex,
  renderPaper,
  renderFilesIndex,
  renderAbout,
  render404,
  renderFeed,
  renderSitemap,
  renderSearchIndex,
  withBaseFactory,
} from './lib/render.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const contentDir = path.join(root, 'src', 'content');
const assetDir = path.join(root, 'src', 'assets');
const outDir = path.join(root, 'docs');
const showDrafts = process.argv.includes('--drafts');
const includeGit = !process.argv.includes('--no-git');

const logger = {
  info: (message) => console.log(`  ${message}`),
  warn: (message) => console.warn(`  ⚠ ${message}`),
  title: (message) => console.log(`\n${message}`),
};

async function readConfig() {
  const raw = await fs.readFile(path.join(root, 'site.config.json'), 'utf8');
  const config = JSON.parse(raw);
  if (config.baseUrl === '/') config.baseUrl = '';
  config.baseUrl = String(config.baseUrl || '').replace(/\/+$/, '');
  return config;
}

async function readMarkdownDir(dir) {
  let entries = [];
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return [];
  }
  const files = entries.filter((entry) => entry.isFile() && entry.name.endsWith('.md'));
  const documents = [];
  for (const file of files) {
    const fullPath = path.join(dir, file.name);
    const raw = await fs.readFile(fullPath, 'utf8');
    const { data, body } = parseFrontMatter(raw);
    documents.push({ ...data, body, file: file.name });
  }
  return documents;
}

function slugFromFile(filename) {
  const base = filename.replace(/\.md$/, '');
  const dated = /^(\d{4}-\d{2}-\d{2})-(.*)$/.exec(base);
  if (dated) return { slug: dated[2], dateFromName: dated[1] };
  return { slug: base, dateFromName: null };
}

function normalizeDate(value) {
  if (!value) return '';
  return String(value).slice(0, 10);
}

function dedupeSlugs(items) {
  const seen = new Map();
  for (const item of items) {
    if (seen.has(item.slug)) {
      logger.warn(`slug 重复："${item.slug}"（${item.file}），已自动加后缀`);
      let suffix = 2;
      while (seen.has(`${item.slug}-${suffix}`)) suffix += 1;
      item.slug = `${item.slug}-${suffix}`;
    }
    seen.set(item.slug, true);
  }
}

async function loadPosts() {
  const documents = await readMarkdownDir(path.join(contentDir, 'posts'));
  const posts = [];

  for (const doc of documents) {
    const { slug, dateFromName } = slugFromFile(doc.file);
    if (doc.draft === true && !showDrafts) continue;
    const date = normalizeDate(doc.date) || dateFromName || '';
    if (!date) logger.warn(`文章 "${doc.file}" 缺少 date，将无法按时间排序`);

    const body = doc.body || '';
    posts.push({
      slug,
      title: doc.title || slug,
      date,
      updated: normalizeDate(doc.updated),
      tags: Array.isArray(doc.tags) ? doc.tags : [],
      summary: doc.summary || plainText(body).slice(0, 110),
      body,
      html: renderMarkdown(body),
      file: doc.file,
    });
  }

  dedupeSlugs(posts);
  posts.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  return posts;
}

async function loadPapers() {
  const documents = await readMarkdownDir(path.join(contentDir, 'papers'));
  const papers = [];

  for (const doc of documents) {
    const { slug } = slugFromFile(doc.file);
    if (doc.draft === true && !showDrafts) continue;
    const body = doc.body || '';
    const year = doc.year
      ? String(doc.year)
      : normalizeDate(doc.date).slice(0, 4) || '';

    papers.push({
      slug,
      title: doc.title || slug,
      authors: Array.isArray(doc.authors) ? doc.authors.join('、') : doc.authors || '',
      venue: doc.venue || '',
      year,
      date: normalizeDate(doc.date) || (year ? `${year}-01-01` : ''),
      tags: Array.isArray(doc.tags) ? doc.tags : [],
      summary: doc.summary || plainText(body).slice(0, 120),
      pdf: doc.pdf || '',
      arxiv: doc.arxiv || '',
      doi: doc.doi || '',
      code: doc.code || '',
      body,
      html: renderMarkdown(body),
      file: doc.file,
    });
  }

  dedupeSlugs(papers);
  papers.sort((a, b) => {
    if (a.year !== b.year) return a.year < b.year ? 1 : -1;
    return a.date < b.date ? 1 : a.date > b.date ? -1 : 0;
  });
  return papers;
}

async function loadFiles() {
  const documents = await readMarkdownDir(path.join(contentDir, 'files'));
  const files = [];

  for (const doc of documents) {
    if (doc.draft === true && !showDrafts) continue;
    const { slug } = slugFromFile(doc.file);
    const body = doc.body || '';
    const date = normalizeDate(doc.date);

    files.push({
      slug,
      title: doc.title || slug,
      date,
      kind: doc.kind || '文件',
      size: doc.size ? String(doc.size) : '',
      href: doc.href || '',
      summary: doc.summary || plainText(body).slice(0, 110),
      tags: Array.isArray(doc.tags) ? doc.tags : [],
      file: doc.file,
    });
  }

  dedupeSlugs(files);
  files.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  return files;
}

/**
 * 读取 git 提交历史，用于「迭代」统计。
 *
 * 克隆得很浅（比如 CI 里 fetch-depth: 1）时只有少量提交，
 * 这种情况下统计会偏少——所以提供了 --no-git 和下面的告警。
 */
function loadCommits() {
  if (!includeGit) return [];

  try {
    const output = execFileSync(
      'git',
      ['log', '--no-merges', '--date=short', '--pretty=format:%ad%x09%s'],
      {
        cwd: root,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
        maxBuffer: 16 * 1024 * 1024,
      }
    );

    return output
      .split('\n')
      .map((line) => line.split('\t'))
      .filter((parts) => parts.length >= 2 && /^\d{4}-\d{2}-\d{2}$/.test(parts[0]))
      .map(([date, ...rest]) => ({ date, subject: rest.join('\t').trim() }));
  } catch {
    logger.warn('读取 git 历史失败，本次不计入「迭代」。');
    return [];
  }
}

async function loadAbout() {
  const docs = await readMarkdownDir(path.join(contentDir, 'pages'));
  const about = docs.find((doc) => doc.file === 'about.md');
  if (!about) {
    return { title: '关于', html: '<p>还没有写「关于」页面。</p>' };
  }
  return {
    title: about.title || '关于',
    html: renderMarkdown(about.body || ''),
  };
}

async function copyAssets() {
  await fs.rm(path.join(outDir, 'assets'), { recursive: true, force: true });
  await fs.cp(assetDir, path.join(outDir, 'assets'), { recursive: true });
}

async function writePage(relativePath, html) {
  const clean = relativePath.replace(/^\/+|\/+$/g, '');
  const target = clean.endsWith('.html')
    ? path.join(outDir, clean)
    : path.join(outDir, clean, 'index.html');
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, html, 'utf8');
}

function collectTags(items) {
  const counts = new Map();
  for (const item of items) {
    for (const tag of item.tags || []) {
      counts.set(tag, (counts.get(tag) || 0) + 1);
    }
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([tag]) => tag);
}

const DAY = 24 * 60 * 60 * 1000;

function toUtcDate(value) {
  const text = String(value || '').slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return null;
  const date = new Date(`${text}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function isoOf(date) {
  return date.toISOString().slice(0, 10);
}

function heatLevel(count) {
  if (count <= 0) return 0;
  if (count === 1) return 1;
  if (count === 2) return 2;
  if (count <= 4) return 3;
  return 4;
}

/**
 * 生成「过去一年」的贡献热力图数据。
 *
 * 贡献来自三类事件：文章（博客）、文件（上传的资料）、迭代（git 提交）。
 * 锚点取最新事件日期（而不是今天），同样的仓库状态永远得到同样的产物。
 */
function buildHeat(events) {
  const byDate = new Map();
  const record = (value, kind) => {
    const date = toUtcDate(value);
    if (!date) return;
    const key = isoOf(date);
    let entry = byDate.get(key);
    if (!entry) {
      entry = { total: 0, kinds: new Map() };
      byDate.set(key, entry);
    }
    entry.total += 1;
    entry.kinds.set(kind, (entry.kinds.get(kind) || 0) + 1);
  };

  for (const event of events) record(event.date, event.kind);

  const known = [...byDate.keys()].sort();
  const anchor = known.length ? toUtcDate(known[known.length - 1]) : new Date();
  anchor.setUTCHours(0, 0, 0, 0);

  // 起点：对齐到周日；终点：对齐到周六，保证是完整的 53 周
  const end = new Date(anchor.getTime() + (6 - anchor.getUTCDay()) * DAY);
  const start = new Date(end.getTime() - (53 * 7 - 1) * DAY);

  const weeks = [];
  const months = [];
  const kindTotals = new Map();
  let total = 0;

  for (let week = 0; week < 53; week++) {
    const days = [];
    for (let day = 0; day < 7; day++) {
      const current = new Date(start.getTime() + (week * 7 + day) * DAY);
      const key = isoOf(current);
      const entry = byDate.get(key);
      const count = entry ? entry.total : 0;
      const kinds = entry ? [...entry.kinds.entries()] : [];

      total += count;
      for (const [kind, value] of kinds) kindTotals.set(kind, (kindTotals.get(kind) || 0) + value);

      days.push({ date: key, count, level: heatLevel(count), kinds });
    }
    weeks.push(days);

    const firstDay = days[0].date;
    const monthIndex = Number(firstDay.slice(5, 7));
    const last = months[months.length - 1];
    if (last && last.month === monthIndex) {
      last.weeks += 1;
    } else {
      months.push({ month: monthIndex, label: `${monthIndex}月`, weeks: 1 });
    }
  }

  // 开头不完整、宽度不足的月份不显示标签
  if (months.length > 1 && months[0].weeks < 2) {
    months[1].weeks += months[0].weeks;
    months.shift();
  }

  // 结尾只有一个月的尾巴时也留空，避免「12月」被挤成「12」
  const tail = months[months.length - 1];
  if (tail && tail.weeks < 2) tail.label = '';

  return {
    weeks,
    months,
    total,
    kindTotals: Object.fromEntries(kindTotals),
    start: isoOf(start),
    end: isoOf(end),
  };
}


async function main() {
  const started = Date.now();
  const config = await readConfig();
  const withBase = withBaseFactory(config.baseUrl);

  logger.title('读取内容');
  const posts = await loadPosts();
  const papers = await loadPapers();
  const files = await loadFiles();
  const about = await loadAbout();
  const commits = loadCommits();
  logger.info(
    `文章 ${posts.length} 篇，笔记 ${papers.length} 条，文件 ${files.length} 个，迭代 ${commits.length} 次`
  );

  // 三类贡献事件：文章 / 文件 / 迭代（笔记归到文章一类展示）
  const KIND_ORDER = { 文章: 0, 文件: 1, 笔记: 2, 迭代: 3 };
  const events = [
    ...posts.map((post) => ({
      kind: '文章',
      date: post.date,
      title: post.title,
      url: `/blog/${post.slug}/`,
    })),
    ...papers.map((paper) => ({
      kind: '笔记',
      date: paper.date,
      title: paper.title,
      url: `/papers/${paper.slug}/`,
    })),
    ...files.map((file) => ({
      kind: '文件',
      date: file.date,
      title: file.title,
      url: `/files/#${file.slug}`,
    })),
    ...commits.map((commit) => ({
      kind: '迭代',
      date: commit.date,
      title: commit.subject,
      url: '',
    })),
  ];

  const activity = events
    .slice()
    .sort((a, b) => {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      const byKind = (KIND_ORDER[a.kind] ?? 9) - (KIND_ORDER[b.kind] ?? 9);
      return byKind !== 0 ? byKind : a.title.localeCompare(b.title);
    })
    .slice(0, 8);

  logger.title('生成页面');
  await fs.rm(outDir, { recursive: true, force: true });
  await fs.mkdir(outDir, { recursive: true });
  await copyAssets();

  const heat = buildHeat(events);
  logger.info(`贡献热力图：${heat.start} → ${heat.end}，共 ${heat.total} 次`);

  const stats = {
    文章: posts.length,
    笔记: papers.length,
    文件: files.length,
    迭代: commits.length,
  };

  await writePage('index.html', renderHome({ config, posts, papers, files, heat, stats, activity }));

  await writePage(
    'blog',
    renderBlogIndex({ config, posts, allTags: collectTags(posts) })
  );
  for (const [index, post] of posts.entries()) {
    // posts 为倒序，index-1 是更新的文章，index+1 是更旧的文章
    await writePage(
      `blog/${post.slug}`,
      renderPost({ config, post, prev: posts[index - 1], next: posts[index + 1] })
    );
  }

  await writePage(
    'papers',
    renderPapersIndex({ config, papers, allTags: collectTags(papers) })
  );
  for (const paper of papers) {
    const siblings = papers
      .filter((item) => {
        if (item.slug === paper.slug) return false;
        return (item.tags || []).some((tag) => (paper.tags || []).includes(tag));
      })
      .slice(0, 5);
    await writePage(`papers/${paper.slug}`, renderPaper({ config, paper, siblings }));
  }

  await writePage('files', renderFilesIndex({ config, files, allTags: collectTags(files) }));
  await writePage('about', renderAbout({ config, html: about.html, title: about.title }));
  await writePage('404.html', render404({ config }));

  logger.title('生成附属文件');
  await fs.writeFile(path.join(outDir, 'feed.xml'), renderFeed({ config, posts }), 'utf8');
  await fs.writeFile(
    path.join(outDir, 'sitemap.xml'),
    renderSitemap({
      config,
      paths: [
        { path: '/' },
        { path: '/blog/' },
        ...posts.map((post) => ({ path: `/blog/${post.slug}/`, lastmod: post.date })),
        { path: '/papers/' },
        ...papers.map((paper) => ({ path: `/papers/${paper.slug}/`, lastmod: paper.date })),
        { path: '/files/' },
        { path: '/about/' },
      ],
    }),
    'utf8'
  );
  await fs.writeFile(path.join(outDir, 'search.json'), renderSearchIndex({ config, posts, papers, files }), 'utf8');
  await fs.writeFile(
    path.join(outDir, 'robots.txt'),
    `User-agent: *\nAllow: /\nSitemap: ${String(config.url || '').replace(/\/+$/, '')}${withBase(
      '/sitemap.xml'
    )}\n`,
    'utf8'
  );
  // 告诉 GitHub Pages 不要用 Jekyll 处理产物
  await fs.writeFile(path.join(outDir, '.nojekyll'), '', 'utf8');

  if (config.cname) {
    await fs.writeFile(path.join(outDir, 'CNAME'), `${config.cname}\n`, 'utf8');
  }

  logger.title('构建完成');
  logger.info(`输出目录：${path.relative(root, outDir)}`);
  logger.info(`耗时：${Date.now() - started} ms`);

  if (String(config.url || '').includes('yourname') || String(config.author || '').includes('你的名字')) {
    logger.warn('site.config.json 还是示例内容，记得改成你自己的信息（url / author / title）。');
  }
}

main().catch((error) => {
  console.error('\n构建失败：', error);
  process.exitCode = 1;
});
