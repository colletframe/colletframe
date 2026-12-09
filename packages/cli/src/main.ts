import { ColletError } from '@colletframe/core';
import { flagBool, parseArgs } from './args.js';
import { HELP, agentCommand, doctorCommand, initCommand, statusCommand, syncCommand, updateCommand, workflowCommand, type CommandResult, type Io } from './commands.js';
import { decideLaunch, runVersion } from './launcher.js';
import { banner, colourEnabled, painter } from './brand.js';
import { currentRelease, selfVersion } from './release.js';

/** Runs the CLI and returns the exit code. Separate from bin.ts so tests can call it. */
export async function main(argv: string[], ioIn: Io): Promise<number> {
  const json = argv.includes('--json');
  const colour = colourEnabled({ isTTY: ioIn.isTTY === true, json, env: ioIn.env });
  const io: Io = { ...ioIn, paint: painter(colour, ioIn.env) };
  const paint = io.paint!;
  try {
    const self = selfVersion();
    const decision = decideLaunch(argv, io.cwd, io.env, self);
    if (decision.delegate) return runVersion(decision.version, argv, io.cwd, io.env);
    if (decision.warning) io.err(`warning: ${decision.warning}`);

    const args = parseArgs(argv);
    if (flagBool(args, 'version') || args.command === 'version' || args.command === '-v') {
      io.out(json ? JSON.stringify({ version: self }) : self);
      return 0;
    }
    if (flagBool(args, 'help') || args.command === 'help' || args.command === '-h') {
      // Help greets the user: the banner comes first, only in a terminal.
      io.out(io.isTTY && !json ? `${banner(self, paint).join('\n')}\n\n${HELP}` : HELP);
      return 0;
    }

    const release = currentRelease();
    let result: CommandResult;
    switch (args.command) {
      case 'init':
        result = initCommand(args, io, release);
        break;
      case 'status':
        result = await statusCommand(args, io, release);
        break;
      case 'doctor':
        result = doctorCommand(args, io, release);
        break;
      case 'sync':
        result = syncCommand(args, io, release);
        break;
      case 'update':
        result = await updateCommand(args, io, release);
        break;
      case 'agent':
        result = agentCommand(args, io, release);
        break;
      case 'workflow':
        result = workflowCommand(args, io, release);
        break;
      default:
        throw new ColletError('CF_USAGE', `Unknown command "${args.command}"`, { hint: 'Run `npx @colletframe/cli help`.' });
    }
    io.out(json ? JSON.stringify(result.data, null, 2) : result.text.join('\n'));
    return result.exitCode;
  } catch (error) {
    if (error instanceof ColletError) {
      if (json) io.out(JSON.stringify({ error: error.toJSON() }, null, 2));
      else io.err(`error ${error.code}: ${error.message}${error.hint ? `\n  hint: ${error.hint}` : ''}`);
      return 1;
    }
    throw error;
  }
}
