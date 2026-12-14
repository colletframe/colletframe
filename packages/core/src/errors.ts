/**
 * Error codes are part of the agent-facing contract: an agent reads `code`
 * to decide what to do and shows `hint` to the human.
 */
export type ErrorCode =
  | 'CF_NOT_WORKSPACE'
  | 'CF_ALREADY_INITIALIZED'
  | 'CF_CONFIG_INVALID'
  | 'CF_LOCK_INVALID'
  | 'CF_UNKNOWN_AGENT'
  | 'CF_ONE_AGENT'
  | 'CF_UNKNOWN_ROLE'
  | 'CF_CONFLICT'
  | 'CF_VERSION_NOT_FOUND'
  | 'CF_APPROVAL_REQUIRED'
  | 'CF_MAJOR_UPDATE'
  | 'CF_DELEGATION_FAILED'
  | 'CF_UNKNOWN_DELEGATED_AGENT'
  | 'CF_UNKNOWN_WORKFLOW'
  | 'CF_USAGE';

export class ColletError extends Error {
  readonly code: ErrorCode;
  readonly hint: string | undefined;
  readonly details: unknown;

  constructor(code: ErrorCode, message: string, options: { hint?: string; details?: unknown } = {}) {
    super(message);
    this.name = 'ColletError';
    this.code = code;
    this.hint = options.hint;
    this.details = options.details;
  }

  toJSON(): Record<string, unknown> {
    return { code: this.code, message: this.message, hint: this.hint, details: this.details };
  }
}
