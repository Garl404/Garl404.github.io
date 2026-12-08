/**
 * 极简 YAML front matter 解析器。
 *
 * 支持的写法：
 *   title: 你好
 *   tags: [a, b]
 *   draft: true
 *   tags:
 *     - a
 *     - b
 *
 * 只覆盖博客/论文条目会用到的子集，不追求完整 YAML 兼容。
 */

function stripQuotes(value) {
  const v = value.trim();
  if (v.length >= 2) {
    const first = v[0];
    const last = v[v.length - 1];
    if ((first === '"' && last === '"') || (first === "'" && last === "'")) {
      return v.slice(1, -1).replace(/\\"/g, '"');
    }
  }
  return v;
}

function coerce(value) {
  const v = stripQuotes(value);
  if (v === 'true') return true;
  if (v === 'false') return false;
  if (v === 'null' || v === '~') return null;
  if (/^-?\d+(\.\d+)?$/.test(v)) return Number(v);
  return v;
}

function parseInlineArray(value) {
  const inner = value.trim().replace(/^\[/, '').replace(/\]$/, '');
  if (!inner.trim()) return [];
  return inner.split(',').map((item) => coerce(item)).filter((item) => item !== '');
}

export function parseFrontMatter(raw) {
  const text = String(raw).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const lines = text.split('\n');

  if (lines[0].trim() !== '---') {
    return { data: {}, body: text };
  }

  let end = -1;
  for (let i = 1; i < lines.length; i++) {
    if (lines[i].trim() === '---') {
      end = i;
      break;
    }
  }
  if (end === -1) {
    return { data: {}, body: text };
  }

  const data = {};
  const fmLines = lines.slice(1, end);
  let currentKey = null;

  for (const rawLine of fmLines) {
    if (!rawLine.trim() || rawLine.trim().startsWith('#')) continue;

    const listItem = /^\s*-\s+(.*)$/.exec(rawLine);
    if (listItem && currentKey) {
      if (!Array.isArray(data[currentKey])) data[currentKey] = [];
      data[currentKey].push(coerce(listItem[1]));
      continue;
    }

    const pair = /^([A-Za-z_][\w-]*)\s*:\s*(.*)$/.exec(rawLine);
    if (!pair) continue;

    const key = pair[1];
    const value = pair[2].trim();
    currentKey = key;

    if (value === '') {
      data[key] = [];
    } else if (value.startsWith('[')) {
      data[key] = parseInlineArray(value);
    } else {
      data[key] = coerce(value);
    }
  }

  // 允许 key: 后面直接跟 - 列表，但不能把空数组误判成字符串
  for (const key of Object.keys(data)) {
    if (Array.isArray(data[key]) && data[key].length === 0) {
      // 保持空数组，交给调用方兜底
    }
  }

  const body = lines.slice(end + 1).join('\n').replace(/^\n+/, '');
  return { data, body };
}
