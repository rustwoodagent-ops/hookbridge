import { parseArgs } from "node:util";

import { EXIT_CODES } from "./constants.js";
import { asHookBridgeError, HookBridgeError } from "./errors.js";
import { runInitCommand } from "./commands/init.js";
import { runValidateCommand } from "./commands/validate.js";
import { runEventCommand } from "./commands/run.js";
import { renderValidationSummary, renderRunSummary } from "./output/human.js";
import { toJsonPayload } from "./output/json.js";

function renderHelp() {
  return `HookBridge

Usage:
  hookbridge init --template demo-three-flows
  hookbridge validate
  hookbridge run --event <event> [--file <path> ...] [--task-id <id>] [--context-json <json>] [--dry-run] [--json]
`;
}

function parseTopLevel(argv) {
  const [command, ...rest] = argv;
  if (!command || command === "-h" || command === "--help" || command === "help") {
    return { command: "help", rest };
  }

  return { command, rest };
}

function parseJson(value) {
  if (!value) {
    return {};
  }

  try {
    return JSON.parse(value);
  } catch (error) {
    throw new HookBridgeError(`Invalid JSON for --context-json: ${error.message}`, {
      exitCode: EXIT_CODES.configFailure
    });
  }
}

function writeJson(payload, stdout) {
  stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
}

export async function runCli(argv = process.argv.slice(2), io = process) {
  const { command, rest } = parseTopLevel(argv);

  if (command === "help") {
    io.stdout.write(renderHelp());
    return EXIT_CODES.success;
  }

  if (command === "init") {
    const options = parseArgs({
      args: rest,
      options: {
        template: { type: "string" }
      },
      allowPositionals: false
    });

    const result = await runInitCommand({
      template: options.values.template
    });
    io.stdout.write(`Template installed: ${result.template}\nDestination: ${result.destination}\n`);
    return EXIT_CODES.success;
  }

  if (command === "validate") {
    const configResult = await runValidateCommand();
    io.stdout.write(`${renderValidationSummary(configResult)}\n`);
    return EXIT_CODES.success;
  }

  if (command === "run") {
    const options = parseArgs({
      args: rest,
      options: {
        event: { type: "string" },
        file: { type: "string", multiple: true },
        "task-id": { type: "string" },
        "context-json": { type: "string" },
        "dry-run": { type: "boolean" },
        json: { type: "boolean" }
      },
      allowPositionals: false
    });

    if (!options.values.event) {
      throw new HookBridgeError(`The run command requires --event <event>.`, {
        exitCode: EXIT_CODES.configFailure
      });
    }

    const runResult = await runEventCommand({
      event: options.values.event,
      files: options.values.file ?? [],
      taskId: options.values["task-id"] ?? "",
      rawContext: parseJson(options.values["context-json"]),
      dryRun: Boolean(options.values["dry-run"])
    });

    if (options.values.json) {
      writeJson(toJsonPayload(runResult), io.stdout);
    } else {
      io.stdout.write(`${renderRunSummary(runResult)}\n`);
    }

    return runResult.result.status === "failed" ? EXIT_CODES.runFailure : EXIT_CODES.success;
  }

  throw new HookBridgeError(`Unknown command "${command}".`, {
    exitCode: EXIT_CODES.configFailure
  });
}

export async function runCliAndExit() {
  try {
    const exitCode = await runCli();
    process.exitCode = exitCode;
  } catch (error) {
    const friendly = asHookBridgeError(error);
    process.stderr.write(`${friendly.message}\n`);
    process.exitCode = friendly.exitCode;
  }
}
