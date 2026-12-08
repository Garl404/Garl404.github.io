#!/usr/bin/env node
/**
 * 构建后的自检：
 *   1. 扫描 docs/ 下所有 HTML，检查内部链接和静态资源是否真实存在；
 *   2. 检查每个页面是否有 title / description；
 *   3. 检查 run 结束时以非零码退出，方便接到 CI 里。
 */

import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'docs');

const config = JSON.parse(await fs.readFile(path.join(root, 'site.config.json'), 'utf8'));
const baseUrl = String(config.baseUrl || '').replace(/\/+$/, '');

async function walk(dir) {
  const result = [];
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) result.push(...(await walk(full)));
    else result.push(full);
  }
  return result;
}

function stripBase(url) {
  if (baseUrl && url.startsWith(baseUrl)) return url.slice(baseUrl.length) || '/';
  return url;
}

function exists(target) {
  return fs
    .stat(target)
    .then((stat) => (stat.isDirectory() ? fs.access(path.join(target, 'index.html')).then(() => true) : true))
    .catch(() => false);
}

const files = (await walk(outDir)).filter((file) => file.endsWith('.html'));
const problems = [];

for (const file of files) {
  const html = await fs.readFile(file, 'utf8');
  const relative = path.relative(outDir, file);

  if (!/<title>[^<]{2,}<\/title>/.test(html)) {
    problems.push(`${relative}: 缺少 <title>`);
  }
  if (!/<meta name="description" content="[^"]+">/.test(html)) {
    problems.push(`${relative}: 缺少 meta description`);
  }

  const links = new Set();
  for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    links.add(match[1]);
  }

  for (const raw of links) {
    const url = raw.trim();
    if (!url) continue;
    if (/^(https?:|mailto:|tel:|data:|javascript:|#)/i.test(url)) continue;

    const clean = stripBase(url.split('#')[0].split('?')[0]);
    if (!clean) continue;

    const target = clean.startsWith('/')
      ? path.join(outDir, clean)
      : path.join(path.dirname(file), clean);

    if (!(await exists(target))) {
      problems.push(`${relative}: 断链 ${url}`);
    }
  }
}

if (problems.length) {
  console.error(`\n  ✗ 发现 ${problems.length} 个问题：\n`);
  for (const problem of problems) console.error(`    - ${problem}`);
  process.exitCode = 1;
} else {
  console.log(`\n  ✓ 检查通过：${files.length} 个页面，链接与 meta 均正常。\n`);
}
