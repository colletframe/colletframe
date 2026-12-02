import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, parse, resolve } from 'node:path';

/** Line endings are normalized so that git's autocrlf never looks like a manual edit. */
export function normalizeText(text: string): string {
  return text.replace(/\r\n/g, '\n');
}

export function sha256(text: string): string {
  return createHash('sha256').update(normalizeText(text), 'utf8').digest('hex');
}

export function readText(path: string): string | undefined {
  return existsSync(path) ? readFileSync(path, 'utf8') : undefined;
}

export function writeText(path: string, text: string): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, normalizeText(text), 'utf8');
}

export function removeFile(path: string): void {
  rmSync(path, { force: true });
}

export function readJson<T>(path: string): T | undefined {
  const text = readText(path);
  return text === undefined ? undefined : (JSON.parse(text) as T);
}

/** Stable JSON: two-space indent and a trailing newline, so diffs stay small. */
export function writeJson(path: string, value: unknown): void {
  writeText(path, `${JSON.stringify(value, null, 2)}\n`);
}

/** Paths stored in config and lock files always use forward slashes. */
export function toPosix(path: string): string {
  return path.replace(/\\/g, '/');
}

export function resolveIn(root: string, relativePath: string): string {
  return join(root, ...relativePath.split('/'));
}

/** Walks up from `start` until a directory contains `marker`. */
export function findUp(start: string, marker: string): string | undefined {
  let dir = resolve(start);
  const { root } = parse(dir);
  for (;;) {
    if (existsSync(join(dir, marker))) return dir;
    if (dir === root) return undefined;
    dir = dirname(dir);
  }
}
