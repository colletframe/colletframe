import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { attributesState, ensureAttributes, renderAttributesBlock } from '../src/gitattributes.js';
import type { Release } from '../src/model.js';
import { doctorWorkspace, initWorkspace, syncWorkspace } from '../src/workspace.js';
import { commitAll, git, gitInit, read, release, skill, tempDir, testDriver, write } from './helpers.js';

const driver = { ...testDriver, generatedPatterns: ['.agent/**'] };
const v1: Release = { ...release('0.1.0', [skill('hello', 'Say hello.\nSecond line.')]), drivers: [driver] };
const BLOCK = renderAttributesBlock(['.agent/**']);

function filesUnder(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? filesUnder(path) : [path];
  });
}

describe('.gitattributes managed block', () => {
  it('lists the framework folder and the driver patterns with eol=lf', () => {
    expect(BLOCK.split('\n').slice(1, -1)).toEqual(['.colletframe/** text eol=lf', '.agent/** text eol=lf']);
  });

  it('init writes the block (@FR-1)', () => {
    const root = tempDir();
    initWorkspace(root, v1, { agents: ['test-agent'], channel: 'beta' });
    expect(read(join(root, '.gitattributes'))).toBe(`${BLOCK}\n`);
    expect(doctorWorkspace(root, v1).problems.map((p) => p.code)).not.toContain('CF_GITATTRIBUTES_MISSING');
  });

  it('sync adds the block and keeps the project lines (@FR-2)', () => {
    const root = tempDir();
    initWorkspace(root, v1, { agents: ['test-agent'], channel: 'beta' });
    write(join(root, '.gitattributes'), '*.png binary\r\n*.sh text eol=lf');
    syncWorkspace(root, v1);
    expect(read(join(root, '.gitattributes'))).toBe(`*.png binary\n*.sh text eol=lf\n${BLOCK}\n`);
  });

  it('sync restores a changed block and keeps the lines around it (@FR-3)', () => {
    const root = tempDir();
    write(join(root, '.gitattributes'), `*.png binary\n${BLOCK.replace('eol=lf', 'eol=crlf')}\n*.sh text\n`);
    expect(attributesState(root, ['.agent/**'])).toBe('changed');
    expect(ensureAttributes(root, ['.agent/**'])).toBe(true);
    expect(read(join(root, '.gitattributes'))).toBe(`*.png binary\n${BLOCK}\n*.sh text\n`);
    expect(ensureAttributes(root, ['.agent/**'])).toBe(false);
  });

  it.each([
    ['missing', '*.png binary\n', 'CF_GITATTRIBUTES_MISSING'],
    ['changed', `${BLOCK.replace('.agent/**', '.other/**')}\n`, 'CF_GITATTRIBUTES_CHANGED'],
  ])('doctor reports a %s block (@FR-4)', (_state, content, code) => {
    const root = tempDir();
    initWorkspace(root, v1, { agents: ['test-agent'], channel: 'beta' });
    write(join(root, '.gitattributes'), content);
    const problem = doctorWorkspace(root, v1).problems.find((p) => p.code === code);
    expect(problem).toMatchObject({ severity: 'warning', hint: expect.stringContaining('sync') });
  });

  it('a clone with core.autocrlf=true keeps LF in framework files and passes doctor (@FR-5)', () => {
    const origin = tempDir();
    gitInit(origin);
    initWorkspace(origin, v1, { agents: ['test-agent'], channel: 'beta' });
    commitAll(origin, 'Install ColletFrame');

    const clone = join(tempDir(), 'clone');
    git(origin, 'clone', '-q', '-c', 'core.autocrlf=true', origin, clone);
    expect(git(clone, 'config', 'core.autocrlf').trim()).toBe('true');
    for (const path of filesUnder(join(clone, '.agent'))) {
      expect(readFileSync(path, 'utf8')).not.toContain('\r');
    }
    const doctor = doctorWorkspace(clone, v1);
    expect(doctor.problems.filter((p) => p.code.startsWith('CF_FILE_') || p.code.startsWith('CF_GITATTRIBUTES_'))).toEqual([]);
  });
});
