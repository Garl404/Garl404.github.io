/**
 * 零依赖 Markdown 渲染器。
 *
 * 支持的语法：标题、段落、粗体/斜体/删除线、行内代码、围栏代码块、
 * 链接、图片、自动链接、引用、有序/无序/任务列表（含一层以上嵌套）、
 * 表格、分隔线、原始 HTML 块。
 *
 * 设计目标是「够用且可预测」，而不是完整实现 CommonMark。
 */

const HTML_ESCAPES = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, (ch) => HTML_ESCAPES[ch]);
}

export function slugify(text = '') {
  const slug = String(text)
    .replace(/<[^>]*>/g, '')
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'section';
}

/* ------------------------------------------------------------------ */
/* 行内渲染                                                            */
/* ------------------------------------------------------------------ */

export function renderInline(source = '') {
  const slots = [];
  const hold = (html) => `\u0000${slots.push(html) - 1}\u0000`;
  let s = String(source);

  // 1. 行内代码：先抽出来，避免内部内容被当成语法
  s = s.replace(/(`+)([^`]|[^`][\s\S]*?)\1/g, (match, ticks, code) => {
    const trimmed = code.replace(/^ /, '').replace(/ $/, '');
    return hold(`<code>${escapeHtml(trimmed)}</code>`);
  });

  // 2. 图片
  s = s.replace(
    /!\[([^\]]*)\]\(\s*([^()\s]+?)(?:\s+"([^"]*)")?\s*\)/g,
    (match, alt, src, title) =>
      hold(
        `<img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}"${
          title ? ` title="${escapeHtml(title)}"` : ''
        } loading="lazy" decoding="async">`
      )
  );

  // 3. 链接
  s = s.replace(
    /\[([^\]]+)\]\(\s*([^()\s]+?)(?:\s+"([^"]*)")?\s*\)/g,
    (match, label, href, title) =>
      hold(
        `<a href="${escapeHtml(href)}"${title ? ` title="${escapeHtml(title)}"` : ''}>${escapeHtml(
          label
        )}</a>`
      )
  );

  // 4. 自动链接 <https://...>
  s = s.replace(/<((?:https?:\/\/|mailto:)[^>\s]+)>/g, (match, url) =>
    hold(`<a href="${escapeHtml(url)}">${escapeHtml(url)}</a>`)
  );

  // 5. 转义剩余 HTML
  s = escapeHtml(s);

  // 6. 强调（占位符不包含这些字符，所以不会互相干扰）
  s = s.replace(/~~([^~\n]+)~~/g, '<del>$1</del>');
  s = s.replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^\w_])__([^_\n]+)__/g, '$1<strong>$2</strong>');
  s = s.replace(/(^|[^*\w])\*([^*\n]+)\*/g, '$1<em>$2</em>');
  s = s.replace(/(^|[^\w_])_([^_\n]+)_/g, '$1<em>$2</em>');

  // 7. 还原
  return s.replace(/\u0000(\d+)\u0000/g, (match, index) => slots[Number(index)]);
}

/* ------------------------------------------------------------------ */
/* 块级渲染                                                            */
/* ------------------------------------------------------------------ */

function indentWidth(line) {
  const match = /^[ \t]*/.exec(line);
  if (!match) return 0;
  return match[0].replace(/\t/g, '    ').length;
}

function dedent(line, width) {
  let removed = 0;
  let index = 0;
  while (index < line.length && removed < width) {
    const ch = line[index];
    if (ch === ' ') {
      removed += 1;
      index += 1;
    } else if (ch === '\t') {
      removed += 4;
      index += 1;
    } else {
      break;
    }
  }
  return line.slice(index);
}

const LIST_ITEM = /^([ \t]*)([-*+]|(\d{1,9})[.)])[ \t]+(.*)$/;
const FENCE = /^[ \t]*(`{3,}|~{3,})[ \t]*([^`\s]*)[ \t]*$/;
const HEADING = /^[ \t]{0,3}(#{1,6})[ \t]+(.+?)[ \t]*$/;
const HR = /^[ \t]{0,3}([-*_])[ \t]*(?:\1[ \t]*){2,}$/;
const QUOTE = /^[ \t]{0,3}>/;
const HTML_BLOCK = /^[ \t]{0,3}<(?:[a-zA-Z!/])/;

function isTableStart(lines, index) {
  const header = lines[index];
  const separator = lines[index + 1];
  if (!header || !separator) return false;
  if (!header.includes('|')) return false;
  if (!/^[\s|:-]+$/.test(separator) || !separator.includes('-')) return false;
  return true;
}

function parseTable(lines, start) {
  const splitRow = (row) =>
    row
      .trim()
      .replace(/^\|/, '')
      .replace(/\|$/, '')
      .split('|')
      .map((cell) => cell.trim());

  const headCells = splitRow(lines[start]);
  const seps = splitRow(lines[start + 1]);
  if (headCells.length !== seps.length) return null;

  const aligns = seps.map((sep) => {
    const left = sep.startsWith(':');
    const right = sep.endsWith(':');
    if (left && right) return 'center';
    if (right) return 'right';
    if (left) return 'left';
    return '';
  });

  let i = start + 2;
  const rows = [];
  while (i < lines.length && lines[i].trim() && lines[i].includes('|')) {
    rows.push(splitRow(lines[i]));
    i += 1;
  }

  const head = headCells
    .map(
      (cell, col) =>
        `<th${aligns[col] ? ` style="text-align:${aligns[col]}"` : ''}>${renderInline(cell)}</th>`
    )
    .join('');

  const body = rows
    .map((row) => {
      const cells = headCells
        .map((unused, col) => {
          const value = row[col] === undefined ? '' : row[col];
          return `<td${aligns[col] ? ` style="text-align:${aligns[col]}"` : ''}>${renderInline(value)}</td>`;
        })
        .join('');
      return `<tr>${cells}</tr>`;
    })
    .join('');

  return {
    html: `<div class="table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`,
    next: i,
  };
}

function parseList(lines, start) {
  const first = LIST_ITEM.exec(lines[start]);
  if (!first) return null;

  const baseIndent = indentWidth(first[1]);
  const ordered = Boolean(first[3]);
  const startNumber = ordered ? Number(first[3]) : 1;
  const items = [];
  let i = start;
  let loose = false;

  while (i < lines.length) {
    const match = LIST_ITEM.exec(lines[i]);
    if (!match || indentWidth(match[1]) !== baseIndent || Boolean(match[3]) !== ordered) break;

    const itemLines = [match[4]];
    i += 1;

    while (i < lines.length) {
      const line = lines[i];

      if (!line.trim()) {
        let lookahead = i + 1;
        while (lookahead < lines.length && !lines[lookahead].trim()) lookahead += 1;
        if (lookahead >= lines.length) {
          i = lookahead;
          break;
        }
        if (indentWidth(lines[lookahead]) > baseIndent) {
          itemLines.push('');
          loose = true;
          i += 1;
          continue;
        }
        break;
      }

      const width = indentWidth(line);
      if (width > baseIndent) {
        itemLines.push(dedent(line, Math.min(width, baseIndent + 4)));
        i += 1;
        continue;
      }

      // 懒续行：没有缩进但也没有列表标记，视为上一行段落的延续
      if (!LIST_ITEM.test(line)) {
        itemLines.push(line.trim());
        loose = true;
        i += 1;
        continue;
      }
      break;
    }

    items.push(itemLines);

    const nextItem = i < lines.length ? LIST_ITEM.exec(lines[i]) : null;
    if (!nextItem || indentWidth(nextItem[1]) !== baseIndent || Boolean(nextItem[3]) !== ordered) {
      break;
    }
  }

  const rendered = items
    .map((itemLines) => {
      const content = itemLines.slice();
      while (content.length && !content[content.length - 1].trim()) content.pop();
      if (!content.length) return '<li></li>';

      let task = null;
      const taskMatch = /^\[([ xX])\][ \t]+([\s\S]*)$/.exec(content[0]);
      if (taskMatch) {
        task = taskMatch[1].toLowerCase() === 'x';
        content[0] = taskMatch[2];
      }

      const hasBlank = content.some((line) => !line.trim());
      const hasNestedList = content
        .slice(1)
        .some((line) => LIST_ITEM.test(line) && indentWidth(line) > 0);

      let inner;
      if (!hasBlank && !hasNestedList) {
        inner = renderInline(content.join('\n').replace(/ {2,}\n/g, '<br>\n'));
      } else {
        inner = renderBlocks(content);
      }

      const checkbox =
        task === null
          ? ''
          : `<input type="checkbox" disabled${task ? ' checked' : ''}> `;
      const wrapper = hasBlank || hasNestedList ? '' : '';
      return `<li${task !== null ? ' class="task-item"' : ''}>${checkbox}${inner}${wrapper}</li>`;
    })
    .join('');

  const tag = ordered ? 'ol' : 'ul';
  const startAttr = ordered && startNumber !== 1 ? ` start="${startNumber}"` : '';
  const cls = loose ? ' class="list-loose"' : '';
  return { html: `<${tag}${startAttr}${cls}>${rendered}</${tag}>`, next: i };
}

export function renderBlocks(lines) {
  const out = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) {
      i += 1;
      continue;
    }

    // 围栏代码块
    const fence = FENCE.exec(line);
    if (fence) {
      const marker = fence[1][0];
      const minLength = fence[1].length;
      const language = fence[2];
      const buffer = [];
      i += 1;
      while (i < lines.length) {
        const closing = new RegExp(`^[ \\t]*${marker}{${minLength},}[ \\t]*$`);
        if (closing.test(lines[i])) {
          i += 1;
          break;
        }
        buffer.push(lines[i]);
        i += 1;
      }
      const cls = language ? ` class="language-${escapeHtml(language)}"` : '';
      out.push(`<pre><code${cls}>${escapeHtml(buffer.join('\n'))}</code></pre>`);
      continue;
    }

    // 标题
    const heading = HEADING.exec(line);
    if (heading) {
      const level = heading[1].length;
      const text = heading[2].replace(/[ \t]+#+[ \t]*$/, '');
      const id = slugify(text);
      out.push(`<h${level} id="${id}">${renderInline(text)}</h${level}>`);
      i += 1;
      continue;
    }

    // 分隔线
    if (HR.test(line)) {
      out.push('<hr>');
      i += 1;
      continue;
    }

    // 引用
    if (QUOTE.test(line)) {
      const buffer = [];
      while (i < lines.length && QUOTE.test(lines[i])) {
        buffer.push(lines[i].replace(/^[ \t]{0,3}>[ \t]?/, ''));
        i += 1;
      }
      out.push(`<blockquote>\n${renderBlocks(buffer)}\n</blockquote>`);
      continue;
    }

    // 表格
    if (isTableStart(lines, i)) {
      const table = parseTable(lines, i);
      if (table) {
        out.push(table.html);
        i = table.next;
        continue;
      }
    }

    // 列表
    if (LIST_ITEM.test(line)) {
      const list = parseList(lines, i);
      if (list) {
        out.push(list.html);
        i = list.next;
        continue;
      }
    }

    // 原始 HTML 块
    if (HTML_BLOCK.test(line)) {
      const buffer = [];
      while (i < lines.length && lines[i].trim()) {
        buffer.push(lines[i]);
        i += 1;
      }
      out.push(buffer.join('\n'));
      continue;
    }

    // 段落
    const paragraph = [];
    while (i < lines.length) {
      const current = lines[i];
      if (!current.trim()) break;
      if (FENCE.test(current)) break;
      if (HEADING.test(current)) break;
      if (HR.test(current)) break;
      if (QUOTE.test(current)) break;
      if (LIST_ITEM.test(current)) break;
      if (HTML_BLOCK.test(current)) break;
      if (isTableStart(lines, i)) break;
      paragraph.push(current);
      i += 1;
    }

    if (paragraph.length) {
      const html = renderInline(paragraph.join('\n').replace(/ {2,}\n/g, '<br>\n'));
      out.push(`<p>${html}</p>`);
    } else {
      // 兜底，避免死循环
      out.push(`<p>${renderInline(line)}</p>`);
      i += 1;
    }
  }

  return out.join('\n');
}

export function renderMarkdown(markdown = '') {
  const lines = String(markdown).replace(/\r\n?/g, '\n').split('\n');
  return renderBlocks(lines);
}

/** 提取纯文本摘要，用于列表页和 meta description。 */
export function plainText(markdown = '') {
  return String(markdown)
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#>*_`~|-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
