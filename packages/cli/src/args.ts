import { ColletError } from '@colletframe/core';

export interface ParsedArgs {
  command: string;
  positionals: string[];
  flags: Record<string, string | boolean | string[]>;
}

const REPEATABLE = new Set(['agent', 'workflow']);
const BOOLEAN = new Set(['json', 'yes', 'force', 'allow-major', 'help', 'version']);

/** `--key value`, `--key=value` and boolean `--flag`. */
export function parseArgs(argv: string[]): ParsedArgs {
  const positionals: string[] = [];
  const flags: ParsedArgs['flags'] = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!;
    if (!arg.startsWith('--')) {
      positionals.push(arg);
      continue;
    }
    const eq = arg.indexOf('=');
    const key = arg.slice(2, eq === -1 ? undefined : eq);
    let value: string | boolean;
    if (eq !== -1) value = arg.slice(eq + 1);
    else if (BOOLEAN.has(key)) value = true;
    else {
      const next = argv[i + 1];
      if (next === undefined || next.startsWith('--')) {
        throw new ColletError('CF_USAGE', `--${key} needs a value`, { hint: 'Run `npx @colletframe/cli help`.' });
      }
      value = next;
      i++;
    }
    if (REPEATABLE.has(key) && typeof value === 'string') {
      const list = (flags[key] as string[] | undefined) ?? [];
      flags[key] = [...list, ...value.split(',').map((v) => v.trim()).filter(Boolean)];
    } else {
      flags[key] = value;
    }
  }
  const [command = 'help', ...rest] = positionals;
  return { command, positionals: rest, flags };
}

export function flagString(args: ParsedArgs, key: string): string | undefined {
  const value = args.flags[key];
  return typeof value === 'string' ? value : undefined;
}

export function flagBool(args: ParsedArgs, key: string): boolean {
  return args.flags[key] === true;
}
