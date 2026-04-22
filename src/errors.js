import { EXIT_CODES } from "./constants.js";

export class HookBridgeError extends Error {
  constructor(message, { exitCode = EXIT_CODES.runFailure, details = undefined } = {}) {
    super(message);
    this.name = "HookBridgeError";
    this.exitCode = exitCode;
    this.details = details;
  }
}

export function asHookBridgeError(error) {
  if (error instanceof HookBridgeError) {
    return error;
  }

  return new HookBridgeError(error?.message ?? String(error));
}
