#!/usr/bin/env node
/**
 * 一键发布：构建 → 提交 → 推送。
 *
 *   npm run deploy
 *
 * 推到 main 之后，GitHub Pages 会用 /docs 目录重新发布（约 30～60 秒）。
 */

import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function run(command, args) {
  execFileSync(command, args, { cwd: root, stdio: 'inherit' });
}

console.log('\n[1/3] 构建');
run(process.execPath, ['src/build.mjs']);

console.log('\n[2/3] 提交');
run('git', ['add', '-A']);
const pending = execFileSync('git', ['status', '--porcelain'], { cwd: root, encoding: 'utf8' });
if (!pending.trim()) {
  console.log('  没有变更，跳过提交。');
} else {
  const stamp = new Date().toISOString().slice(0, 16).replace('T', ' ');
  run('git', ['commit', '-m', `chore: 重新构建站点 ${stamp}`]);
}

console.log('\n[3/3] 推送');
run('git', ['push']);

console.log('\n完成。GitHub Pages 通常 30～60 秒后更新。\n');
