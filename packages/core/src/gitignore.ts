import { LOCAL_FILES } from './constants.js';
import { readText, resolveIn, writeText } from './fs-utils.js';

function ignored(lines: string[], entry: string): boolean {
  return lines.some((line) => line.trim() === entry || line.trim() === `/${entry}`);
}

/** Per-developer files that are missing from the workspace `.gitignore`. */
export function missingIgnores(root: string): string[] {
  const lines = (readText(resolveIn(root, '.gitignore')) ?? '').split(/\r?\n/);
  return LOCAL_FILES.filter((entry) => !ignored(lines, entry));
}

/** Adds the per-developer files to `.gitignore`, keeping whatever is already there. */
export function ensureGitignore(root: string): string[] {
  const missing = missingIgnores(root);
  if (missing.length === 0) return [];
  const path = resolveIn(root, '.gitignore');
  const current = readText(path) ?? '';
  const prefix = current === '' || current.endsWith('\n') ? current : `${current}\n`;
  writeText(path, `${prefix}# Per-developer ColletFrame files (never committed)\n${missing.join('\n')}\n`);
  return missing;
}
