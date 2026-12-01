/**
 * Renders the small Markdown subset used in content files into DOM nodes
 * (no innerHTML anywhere, so content can never inject markup).
 *
 * Blocks: paragraphs, ```fenced code``` (lang + optional title), - / 1. lists,
 *         > notes, | tables |, #### small headings.
 * Inline: `code` (always LTR), **bold**, [text](https://link).
 * Plain Hebrew text flows RTL; inline code and code blocks are isolated LTR.
 */
import { h } from './dom.js';
import { codeBlock } from './code.js';

const FENCE_RE = /^\s*(`{3,}|~{3,})\s*([^\s`~]*)\s*(.*)$/;
const LIST_RE = /^\s*([-*]|\d+[.)])\s+(.*)$/;
const INLINE_RE = /(`+)([\s\S]*?[^`])\1(?!`)|\*\*([^*]+?)\*\*|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;

function closesFence(line, open) {
  const t = line.trim();
  return t.length >= open.length && t[0] === open[0] && /^(`+|~+)$/.test(t);
}

export function inline(text) {
  const out = [];
  let last = 0;
  for (const m of String(text).matchAll(INLINE_RE)) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1]) out.push(h('code', { class: 'rt-code', dir: 'ltr' }, m[2]));
    else if (m[3]) out.push(h('strong', inline(m[3])));
    else if (m[4]) out.push(h('a', { href: m[5], target: '_blank', rel: 'noopener noreferrer' }, m[4]));
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function isTableStart(lines, i) {
  return /^\s*\|/.test(lines[i]) && i + 1 < lines.length && /^\s*\|?\s*:?-{3,}/.test(lines[i + 1]);
}

function isBlockStart(lines, i) {
  const l = lines[i];
  return FENCE_RE.test(l) || /^#{4,6}\s/.test(l) || /^\s*>/.test(l) || LIST_RE.test(l) || isTableStart(lines, i);
}

const cells = (line) => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());

export function renderRich(text) {
  const frag = document.createDocumentFragment();
  const lines = String(text || '').replace(/\r\n?/g, '\n').split('\n');
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i += 1;
      continue;
    }

    const fm = line.match(FENCE_RE);
    if (fm) {
      const body = [];
      i += 1;
      while (i < lines.length && !closesFence(lines[i], fm[1])) {
        body.push(lines[i]);
        i += 1;
      }
      i += 1; // closing fence
      frag.append(codeBlock(body.join('\n'), fm[2], fm[3]));
      continue;
    }

    const hm = line.match(/^#{4,6}\s+(.*)$/);
    if (hm) {
      frag.append(h('h4', { class: 'rt-h' }, inline(hm[1])));
      i += 1;
      continue;
    }

    if (isTableStart(lines, i)) {
      const head = cells(lines[i]);
      i += 2;
      const rows = [];
      while (i < lines.length && /^\s*\|/.test(lines[i])) {
        rows.push(cells(lines[i]));
        i += 1;
      }
      frag.append(h('div', { class: 'rt-table-wrap' },
        h('table', { class: 'rt-table' },
          h('thead', h('tr', head.map((c) => h('th', inline(c))))),
          h('tbody', rows.map((r) => h('tr', r.map((c) => h('td', inline(c)))))))));
      continue;
    }

    if (/^\s*>/.test(line)) {
      const body = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) {
        body.push(lines[i].replace(/^\s*>\s?/, ''));
        i += 1;
      }
      frag.append(h('aside', { class: 'rt-note' }, renderRich(body.join('\n'))));
      continue;
    }

    const lm = line.match(LIST_RE);
    if (lm) {
      const ordered = /^\d/.test(lm[1]);
      const items = [];
      while (i < lines.length) {
        const cur = lines[i];
        const m = cur.match(LIST_RE);
        if (m && /^\d/.test(m[1]) === ordered) {
          items.push([m[2]]);
          i += 1;
        } else if (items.length && cur.trim() && /^\s{2,}/.test(cur) && !FENCE_RE.test(cur)) {
          items[items.length - 1].push(cur.trim()); // indented continuation line
          i += 1;
        } else break;
      }
      frag.append(h(ordered ? 'ol' : 'ul', { class: 'rt-list' }, items.map((it) => h('li', inline(it.join(' '))))));
      continue;
    }

    const para = [];
    while (i < lines.length && lines[i].trim() && !isBlockStart(lines, i)) {
      para.push(lines[i].trim());
      i += 1;
    }
    frag.append(h('p', inline(para.join(' '))));
  }
  return frag;
}

/** Wraps rendered rich text in a container element. */
export function rich(text, className = 'rt') {
  return h('div', { class: className }, renderRich(text));
}
