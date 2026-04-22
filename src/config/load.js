import fs from "node:fs/promises";
import path from "node:path";
import YAML from "yaml";

import { CONFIG_FILENAME, EXIT_CODES } from "../constants.js";
import { HookBridgeError } from "../errors.js";
import { normalizeConfig } from "./normalize.js";

export async function loadConfig({ repoRoot, configPath } = {}) {
  const resolvedConfigPath = configPath
    ? path.resolve(repoRoot ?? process.cwd(), configPath)
    : path.resolve(repoRoot ?? process.cwd(), CONFIG_FILENAME);

  let rawText;
  try {
    rawText = await fs.readFile(resolvedConfigPath, "utf8");
  } catch (error) {
    if (error?.code === "ENOENT") {
      throw new HookBridgeError(`Could not find ${CONFIG_FILENAME} in ${repoRoot ?? process.cwd()}.`, {
        exitCode: EXIT_CODES.configFailure
      });
    }

    throw error;
  }

  let parsed;
  try {
    parsed = YAML.parse(rawText);
  } catch (error) {
    throw new HookBridgeError(`Failed to parse ${path.basename(resolvedConfigPath)}: ${error.message}`, {
      exitCode: EXIT_CODES.configFailure
    });
  }

  const config = normalizeConfig(parsed);

  return {
    config,
    configPath: resolvedConfigPath
  };
}
