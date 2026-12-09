import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync } from 'node:fs';
import { resolveIn, writeText } from '../fs-utils.js';
import { ensureGitignore } from '../gitignore.js';
import type { Migration } from '../model.js';

/** Entries of a folder other than `.gitkeep`; empty if the folder does not exist. */
function contents(path: string): string[] {
  return existsSync(path) ? readdirSync(path).filter((name) => name !== '.gitkeep') : [];
}

/**
 * Data migrations shipped with this version, in order. A migration is never
 * edited or removed after release: workspaces record applied ids in the lock file.
 * Migrations do not depend on constants that may change later.
 */
export const migrations: Migration[] = [
  {
    id: '0001-workspace-layout',
    description: 'Create the project-owned workspace folders.',
    up({ root, log }) {
      for (const dir of ['targets', 'conventions', 'knowledge', 'tasks', 'overrides']) {
        const path = resolveIn(root, dir);
        if (!existsSync(path)) {
          mkdirSync(path, { recursive: true });
          log(`created ${dir}/`);
        }
      }
    },
  },
  {
    id: '0002-feature-workspace-layout',
    description:
      'Move to the feature workspace layout: collet.kb/ for rules and knowledge, tasks/active and tasks/archive, ' +
      'per-developer targets and git policy files in .gitignore instead of targets/ and repos/.',
    up({ root, log }) {
      for (const dir of ['conventions', 'collet.kb/rules', 'collet.kb/knowledge', 'tasks/active', 'tasks/archive', 'overrides']) {
        const keep = resolveIn(root, `${dir}/.gitkeep`);
        if (!existsSync(keep)) {
          writeText(keep, '');
          log(`created ${dir}/`);
        }
      }

      const moveAll = (from: string, to: string, skip: string[] = []) => {
        for (const name of contents(resolveIn(root, from))) {
          if (skip.includes(name)) continue;
          const target = resolveIn(root, `${to}/${name}`);
          if (existsSync(target)) {
            log(`kept ${from}/${name}: ${to}/${name} already exists`);
            continue;
          }
          renameSync(resolveIn(root, `${from}/${name}`), target);
          log(`moved ${from}/${name} to ${to}/${name}`);
        }
      };
      const removeIfEmpty = (dir: string) => {
        const path = resolveIn(root, dir);
        if (existsSync(path) && contents(path).length === 0) {
          rmSync(path, { recursive: true, force: true });
          log(`removed ${dir}/`);
        }
      };

      moveAll('knowledge', 'collet.kb/knowledge');
      removeIfEmpty('knowledge');
      moveAll('tasks', 'tasks/active', ['active', 'archive']);
      rmSync(resolveIn(root, 'tasks/.gitkeep'), { force: true });

      if (contents(resolveIn(root, 'targets')).length > 0) {
        log('targets/ is not empty: connect the targets again with the target.add skill, then delete targets/');
      } else removeIfEmpty('targets');

      for (const entry of ensureGitignore(root)) log(`added ${entry} to .gitignore`);
    },
  },
  {
    id: '0003-rules-folders',
    description:
      'Split collet.kb/rules/ into process/ (how we work) and application/ (what the application uses or does). ' +
      'Existing rules are not moved: doctor asks the agent to sort them with the human.',
    up({ root, log }) {
      for (const dir of ['collet.kb/rules/process', 'collet.kb/rules/application']) {
        const keep = resolveIn(root, `${dir}/.gitkeep`);
        if (!existsSync(keep)) {
          writeText(keep, '');
          log(`created ${dir}/`);
        }
      }
      rmSync(resolveIn(root, 'collet.kb/rules/.gitkeep'), { force: true });
    },
  },
  {
    id: '0004-conventions-common',
    description:
      'Conventions sets become folders of short lists: conventions/<set>/README.md is renamed to common.md, ' +
      'which gets an empty "Read also" table for case files.',
    up({ root, log }) {
      const base = resolveIn(root, 'conventions');
      if (!existsSync(base)) return;
      for (const entry of readdirSync(base, { withFileTypes: true })) {
        if (!entry.isDirectory()) continue;
        const set = `conventions/${entry.name}`;
        const readme = resolveIn(root, `${set}/README.md`);
        const common = resolveIn(root, `${set}/common.md`);
        if (!existsSync(readme)) continue;
        if (existsSync(common)) {
          log(`kept ${set}/README.md: ${set}/common.md already exists — merge them by hand`);
          continue;
        }
        const text = readFileSync(readme, 'utf8');
        const table = '## Read also\n\n| File | Read when |\n|---|---|\n';
        let next = text;
        if (!/^## Read also\s*$/m.test(text)) {
          const lines = text.split(/\r?\n/);
          const applies = lines.findIndex((line) => line.startsWith('Applies to:'));
          const heading = lines.findIndex((line) => line.startsWith('# '));
          const at = applies >= 0 ? applies + 1 : heading >= 0 ? heading + 1 : 0;
          const before = lines.slice(0, at).join('\n');
          const after = lines.slice(at).join('\n').replace(/^\n+/, '');
          next = `${before}${before ? '\n\n' : ''}${table}${after ? `\n${after}` : ''}`;
        }
        writeText(common, next);
        rmSync(readme);
        log(`renamed ${set}/README.md to ${set}/common.md and added the "Read also" table`);
      }
    },
  },
  {
    id: '0005-models-file-ignored',
    description: 'Keep colletframe.models.json, the per-developer choice of models for delegated agents, out of git.',
    up({ root, log }) {
      const path = resolveIn(root, '.gitignore');
      const current = existsSync(path) ? readFileSync(path, 'utf8') : '';
      if (current.split(/\r?\n/).some((line) => ['colletframe.models.json', '/colletframe.models.json'].includes(line.trim()))) return;
      const prefix = current === '' || current.endsWith('\n') ? current : `${current}\n`;
      writeText(path, `${prefix}# Per-developer ColletFrame files (never committed)\ncolletframe.models.json\n`);
      log('added colletframe.models.json to .gitignore');
    },
  },
  {
    id: '0006-workflows-in-config',
    description: 'Record the installed workflow packages in colletframe.json; workspaces made before them get the feature workflow.',
    up({ root, log }) {
      const path = resolveIn(root, 'colletframe.json');
      if (!existsSync(path)) return;
      const config = JSON.parse(readFileSync(path, 'utf8')) as Record<string, unknown>;
      if (config.workflows !== undefined) return;
      const next: Record<string, unknown> = {};
      for (const [key, value] of Object.entries(config)) {
        next[key] = value;
        if (key === 'agents') next.workflows = ['feature'];
      }
      if (next.workflows === undefined) next.workflows = ['feature'];
      writeText(path, `${JSON.stringify(next, null, 2)}\n`);
      log('installed the feature workflow: added "workflows": ["feature"] to colletframe.json');
    },
  },
  {
    id: '0007-stage-derived',
    description: 'The stage of a task is derived from its folder by the task.navigate skill, so manifests no longer store it.',
    up({ root, log }) {
      for (const place of ['tasks/active', 'tasks/archive']) {
        const dir = resolveIn(root, place);
        if (!existsSync(dir)) continue;
        for (const entry of readdirSync(dir, { withFileTypes: true })) {
          if (!entry.isDirectory()) continue;
          const path = resolveIn(root, `${place}/${entry.name}/manifest.json`);
          if (!existsSync(path)) continue;
          let manifest: Record<string, unknown>;
          try {
            manifest = JSON.parse(readFileSync(path, 'utf8')) as Record<string, unknown>;
          } catch {
            continue;
          }
          if (!('stage' in manifest)) continue;
          delete manifest.stage;
          writeText(path, `${JSON.stringify(manifest, null, 2)}\n`);
          log(`${place}/${entry.name}/manifest.json: removed "stage", task.navigate derives it from the task folder`);
        }
      }
    },
  },
];

