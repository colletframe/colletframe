import { describe, expect, it } from 'vitest';
import { parseFrontmatter, stringifyFrontmatter } from '../src/frontmatter.js';

describe('frontmatter', () => {
  it('parses flat key-value frontmatter and the body', () => {
    const doc = parseFrontmatter('---\r\nid: task.new\r\ntitle: "New: task"\r\n---\r\n\r\n# Body\r\n');
    expect(doc.data).toEqual({ id: 'task.new', title: 'New: task' });
    expect(doc.body).toBe('# Body\n');
  });

  it('returns the whole text as body without frontmatter', () => {
    expect(parseFrontmatter('# Only body')).toEqual({ data: {}, body: '# Only body' });
  });

  it('round-trips values that need quoting', () => {
    const text = stringifyFrontmatter({ name: 'x', description: 'Use when: always' }, 'Body\n');
    expect(parseFrontmatter(text)).toEqual({ data: { name: 'x', description: 'Use when: always' }, body: 'Body\n' });
  });

  it('rejects malformed lines', () => {
    expect(() => parseFrontmatter('---\nnot a pair\n---\n')).toThrow(/Invalid frontmatter/);
  });
});
