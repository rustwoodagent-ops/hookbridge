import path from "node:path";

import { EXIT_CODES } from "../constants.js";
import { HookBridgeError } from "../errors.js";
import { isSupportedEvent } from "./event-types.js";

export function buildEventContext({
  event,
  files = [],
  taskId = "",
  repoRoot = process.cwd(),
  rawContext = {}
}) {
  if (!isSupportedEvent(event)) {
    throw new HookBridgeError(`Unsupported event "${event}".`, {
      exitCode: EXIT_CODES.configFailure
    });
  }

  return {
    event,
    files: files.map((file) => path.normalize(file)),
    taskId,
    repoRoot,
    rawContext
  };
}
