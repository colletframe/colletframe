#!/usr/bin/env node
// Builds a task's documentation page: <task>/docs/docs.md → <task>/docs/index.html.
// Usage: node build-docs.mjs <task folder>
// Needs only Node.js. The page loads the workspace's one copy of Mermaid, .colletframe/vendor/mermaid.min.js,
// by a relative path, so it opens offline; tasks/active/<id> and tasks/archive/<id> are at the same depth.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));

const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function slug(text, used) {
  const base = text.toLowerCase().replace(/<[^>]*>/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section';
  let id = base;
  for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
  used.add(id);
  return id;
}

export function inline(text) {
  const parts = text.split(/(`[^`]*`)/);
  return parts
    .map((part) => {
      if (part.startsWith('`') && part.endsWith('`') && part.length > 1) return `<code>${escape(part.slice(1, -1))}</code>`;
      return escape(part)
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => `<a href="${href}">${label}</a>`);
    })
    .join('');
}

const cells = (line) => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((cell) => cell.trim());

/** A small Markdown subset: headings, paragraphs, lists, tables, code blocks and Mermaid diagrams. */
export function render(markdown) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const html = [];
  const nav = [];
  const used = new Set();
  let title;
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const fence = line.match(/^```\s*(\S*)/);
    if (fence) {
      const body = [];
      for (i++; i < lines.length && !lines[i].startsWith('```'); i++) body.push(lines[i]);
      i++;
      const code = escape(body.join('\n'));
      html.push(fence[1] === 'mermaid' ? `<pre class="mermaid">${code}</pre>` : `<pre><code>${code}</code></pre>`);
      continue;
    }
    const heading = line.match(/^(#{1,3})\s+(.*)$/);
    if (heading) {
      const level = heading[1].length;
      const text = inline(heading[2].trim());
      if (level === 1 && title === undefined) {
        title = heading[2].trim();
      } else {
        const id = slug(text, used);
        html.push(`<h${level} id="${id}">${text}</h${level}>`);
        if (level === 2) nav.push({ id, text, children: [] });
        else if (level === 3 && nav.length > 0) nav.at(-1).children.push({ id, text });
      }
      i++;
      continue;
    }
    if (/^\s*\|/.test(line) && i + 1 < lines.length && /^\s*\|?\s*:?-{3,}/.test(lines[i + 1])) {
      const head = cells(line);
      const rows = [];
      for (i += 2; i < lines.length && /^\s*\|/.test(lines[i]); i++) rows.push(cells(lines[i]));
      html.push(
        `<table><thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>` +
          rows.map((row) => `<tr>${row.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('') +
          '</tbody></table>',
      );
      continue;
    }
    const item = line.match(/^\s*([-*]|\d+\.)\s+(.*)$/);
    if (item) {
      const ordered = /\d/.test(item[1]);
      const items = [];
      while (i < lines.length) {
        const next = lines[i].match(/^\s*([-*]|\d+\.)\s+(.*)$/);
        if (!next) break;
        items.push(`<li>${inline(next[2])}</li>`);
        i++;
      }
      html.push(`<${ordered ? 'ol' : 'ul'}>${items.join('')}</${ordered ? 'ol' : 'ul'}>`);
      continue;
    }
    if (line.trim() === '') {
      i++;
      continue;
    }
    const paragraph = [];
    while (i < lines.length && lines[i].trim() !== '' && !/^(#{1,3}\s|```|\s*\||\s*([-*]|\d+\.)\s)/.test(lines[i])) paragraph.push(lines[i++].trim());
    html.push(`<p>${inline(paragraph.join(' '))}</p>`);
  }
  const navHtml = nav
    .map(
      (section) =>
        `<li><a href="#${section.id}">${section.text}</a>` +
        (section.children.length > 0 ? `<ul>${section.children.map((c) => `<li><a href="#${c.id}">${c.text}</a></li>`).join('')}</ul>` : '') +
        '</li>',
    )
    .join('');
  return { title: title ?? 'Task documentation', content: html.join('\n'), nav: `<ul>${navHtml}</ul>` };
}

function workspaceRoot(from) {
  for (let dir = resolve(from); ; dir = dirname(dir)) {
    if (existsSync(join(dir, 'colletframe.json')) || existsSync(join(dir, 'colletframe.lock.json'))) return dir;
    if (dirname(dir) === dir) return undefined;
  }
}

export function build(taskDir) {
  const docsDir = join(resolve(taskDir), 'docs');
  const source = join(docsDir, 'docs.md');
  if (!existsSync(source)) throw new Error(`${source} does not exist: write it first`);
  const root = workspaceRoot(taskDir);
  if (!root) throw new Error(`${taskDir} is not inside a ColletFrame workspace`);
  const mermaid = relative(docsDir, join(root, '.colletframe', 'vendor', 'mermaid.min.js')).split('\\').join('/');
  const page = render(readFileSync(source, 'utf8'));
  const template = readFileSync(join(here, '..', 'template.html'), 'utf8');
  const html = template
    .replace(/\{\{title\}\}/g, escape(page.title))
    .replace('{{nav}}', page.nav)
    .replace('{{content}}', page.content)
    .replace('{{mermaid}}', mermaid);
  writeFileSync(join(docsDir, 'index.html'), html);
  return { file: join(docsDir, 'index.html'), mermaid, vendorPresent: existsSync(join(root, '.colletframe', 'vendor', 'mermaid.min.js')) };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const taskDir = process.argv[2];
  if (!taskDir) {
    console.error('usage: node build-docs.mjs <task folder>');
    process.exit(2);
  }
  try {
    const result = build(taskDir);
    console.log(`built ${result.file}`);
    if (!result.vendorPresent) console.error('warning: .colletframe/vendor/mermaid.min.js is missing; run `npx @colletframe/cli sync`');
  } catch (error) {
    console.error(`error: ${error.message}`);
    process.exit(1);
  }
}
