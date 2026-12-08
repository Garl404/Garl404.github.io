#!/usr/bin/env node
/**
 * 新建一篇文章：
 *
 *   node tools/new-post.mjs "我的一篇新文章"
 *   node tools/new-post.mjs "Idea 记录" --paper
 */

import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const isPaper = args.includes('--paper');
const title = args.filter((arg) => !arg.startsWith('--')).join(' ').trim();

if (!title) {
  console.error('用法：node tools/new-post.mjs "文章标题" [--paper]');
  process.exit(1);
}

function today() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

function slugify(text) {
  return (
    text
      .trim()
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, '-')
      .replace(/^-+|-+$/g, '') || 'post'
  );
}

const date = today();
const slug = slugify(title);
const dir = path.join(root, 'src', 'content', isPaper ? 'papers' : 'posts');
const file = path.join(dir, `${date}-${slug}.md`);

const postTemplate = `---
title: ${title}
date: ${date}
tags: []
summary: 用一句话说明这篇文章讲了什么。
---

正文从这里开始。

## 小节标题

写点什么。
`;

const paperTemplate = `---
title: ${title}
authors: 作者列表
venue: 会议或期刊
year: ${date.slice(0, 4)}
tags: []
summary: 一句话概括这篇论文的贡献。
arxiv: 
pdf: 
doi: 
code: 
date: ${date}
---

## 一句话

## 问题

## 方法要点

## 证据

## 我的疑问
`;

try {
  await fs.access(file);
  console.error(`文件已存在：${path.relative(root, file)}`);
  process.exit(1);
} catch {
  /* 文件不存在，继续 */
}

await fs.mkdir(dir, { recursive: true });
await fs.writeFile(file, isPaper ? paperTemplate : postTemplate, 'utf8');

console.log(`\n  已创建：${path.relative(root, file)}`);
console.log('  写完执行：npm run build && npm run dev\n');
