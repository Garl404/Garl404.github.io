#!/usr/bin/env node
/**
 * 本地预览服务器：托管 docs/ 目录，支持目录索引与 404 回退。
 *
 *   node tools/serve.mjs          http://localhost:4000
 *   node tools/serve.mjs 8080     自定义端口
 */

import http from 'node:http';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const docsDir = path.join(root, 'docs');
const port = Number(process.argv[2] || process.env.PORT || 4000);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
};

async function resolveFile(urlPath) {
  const decoded = decodeURIComponent(urlPath.split('?')[0].split('#')[0]);
  const normalized = path
    .normalize(decoded)
    .replace(/^([/\\])+/, '')
    .replace(/^(\.\.[/\\])+/, '');
  let target = path.join(docsDir, normalized);

  // 防止路径穿越
  if (!target.startsWith(docsDir)) return null;

  try {
    const stat = await fs.stat(target);
    if (stat.isDirectory()) {
      target = path.join(target, 'index.html');
      await fs.access(target);
    }
    return target;
  } catch {
    return null;
  }
}

const server = http.createServer(async (req, res) => {
  const file = await resolveFile(req.url || '/');

  if (!file) {
    try {
      const body = await fs.readFile(path.join(docsDir, '404.html'));
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(body);
    } catch {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found');
    }
    console.log(`  404 ${req.url}`);
    return;
  }

  const body = await fs.readFile(file);
  res.writeHead(200, {
    'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream',
    'Cache-Control': 'no-cache',
  });
  res.end(body);
  console.log(`  200 ${req.url}`);
});

server.listen(port, () => {
  console.log(`\n  预览地址：http://localhost:${port}`);
  console.log(`  根目录：  ${path.relative(root, docsDir)}\n`);
  console.log('  按 Ctrl+C 停止。\n');
});
