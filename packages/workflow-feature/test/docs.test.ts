import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
// @ts-expect-error -- a plain Node script shipped with the docs skill, without type declarations
import { build, render } from '../skills/docs/scripts/build-docs.mjs';
import { featureWorkflow } from '../src/index.js';

const source = `# Invoice export

## Overview
Accountants exported invoices **by hand**. Now \`GET /export\` does it; see [the flows](#flows).

## Flows

### Export invoices
The user asks for a CSV.

\`\`\`mermaid
sequenceDiagram
  User->>API: GET /export?from=<date>
\`\`\`

### Filter drafts
- drafts are skipped
- 1 < 2 & 3 > 2

## Requirements to implementation

| Requirement | Steps |
|---|---|
| @FR-1 | B1, B2 |
`;

function workspace(): string {
  const root = mkdtempSync(join(tmpdir(), 'colletframe-docs-'));
  writeFileSync(join(root, 'colletframe.json'), '{}');
  mkdirSync(join(root, '.colletframe/vendor'), { recursive: true });
  writeFileSync(join(root, '.colletframe/vendor/mermaid.min.js'), '');
  return root;
}

describe('docs page', () => {
  it('renders the overview, the flows as navigation and the diagrams', () => {
    const page = render(source);
    expect(page.title).toBe('Invoice export');
    expect(page.nav).toBe(
      '<ul><li><a href="#overview">Overview</a></li><li><a href="#flows">Flows</a><ul><li><a href="#export-invoices">Export invoices</a></li><li><a href="#filter-drafts">Filter drafts</a></li></ul></li><li><a href="#requirements-to-implementation">Requirements to implementation</a></li></ul>',
    );
    expect(page.content).toContain('<pre class="mermaid">sequenceDiagram\n  User-&gt;&gt;API: GET /export?from=&lt;date&gt;</pre>');
    expect(page.content).toContain('<strong>by hand</strong>');
    expect(page.content).toContain('<code>GET /export</code>');
    expect(page.content).toContain('<li>1 &lt; 2 &amp; 3 &gt; 2</li>');
    expect(page.content).toContain('<td>@FR-1</td><td>B1, B2</td>');
    expect(page.content.indexOf('id="overview"')).toBeLessThan(page.content.indexOf('id="flows"'));
  });

  it('builds index.html that loads the one Mermaid copy of the workspace, from active and archived tasks alike', () => {
    const root = workspace();
    for (const place of ['tasks/active/CF-1-export', 'tasks/archive/CF-1-export']) {
      const task = join(root, place);
      mkdirSync(join(task, 'docs'), { recursive: true });
      writeFileSync(join(task, 'docs/docs.md'), source);
      const result = build(task);
      expect(result.mermaid).toBe('../../../../.colletframe/vendor/mermaid.min.js');
      expect(result.vendorPresent).toBe(true);
      const html = readFileSync(join(task, 'docs/index.html'), 'utf8');
      expect(html).toContain('<script src="../../../../.colletframe/vendor/mermaid.min.js"></script>');
      expect(html).toContain('<title>Invoice export</title>');
      expect(html).not.toMatch(/\{\{(title|nav|content|mermaid)\}\}/);
      expect(html).not.toMatch(/https?:\/\/[^"]*mermaid/);
    }
  });

  it('styles the page with the brand assets inline and marks it as made with ColletFrame', () => {
    const root = workspace();
    const task = join(root, 'tasks/active/CF-2-brand');
    mkdirSync(join(task, 'docs'), { recursive: true });
    writeFileSync(join(task, 'docs/docs.md'), source);
    build(task);
    const html = readFileSync(join(task, 'docs/index.html'), 'utf8');
    expect(html).not.toMatch(/\{\{\w+\}\}/);
    expect(html).toContain('--cf-accent');
    expect(html).toContain('.cf-report {');
    expect(html).toContain('<symbol id="cf-mark"');
    expect(html).toContain('<symbol id="cf-stage-docs"');
    expect(html).toContain('<span class="cf-brand"><svg aria-hidden="true"><use href="#cf-mark"/></svg>ColletFrame</span>');
    expect(html).toContain('Made with ColletFrame');
    expect(html).toContain('"primaryBorderColor":"#5b4bea"');
    expect(html).toContain('<div class="cf-panel cf-diagram"><pre class="mermaid">');
    expect(html).toContain('<table class="cf-table">');
    expect(html).not.toMatch(/<link[^>]+href="https?:/);
  });

  it('ships only the brand assets licensed for the product, with their terms', () => {
    const docs = featureWorkflow().skills.find((s) => s.id === 'docs')!;
    const brand = docs.files.filter((f) => f.path.startsWith('brand/')).map((f) => f.path).sort();
    expect(brand).toEqual([
      'brand/LICENSE.md',
      'brand/mark.svg',
      'brand/mermaid-dark.json',
      'brand/mermaid-light.json',
      'brand/report.css',
      'brand/sprite.svg',
      'brand/tokens.css',
    ]);
    const license = docs.files.find((f) => f.path === 'brand/LICENSE.md')!.content;
    for (const path of brand) if (path !== 'brand/LICENSE.md') expect(license).toContain('`' + path.slice('brand/'.length) + '`');
  });

  it('refuses a task without docs.md', () => {
    const root = workspace();
    expect(() => build(join(root, 'tasks/active/none'))).toThrow(/docs\.md does not exist/);
  });

  it('ships Mermaid with its license as vendor files of the feature workflow', () => {
    const vendor = featureWorkflow().vendor ?? [];
    expect(vendor.map((f) => f.path)).toEqual(['mermaid.min.js', 'mermaid.LICENSE', 'mermaid.THIRD_PARTY_NOTICES']);
    expect(vendor[0]!.content.length).toBeGreaterThan(1_000_000);
    expect(vendor[1]!.content).toMatch(/MIT/);
  });
});
