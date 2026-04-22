import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { TEMPLATE_NAMES, EXIT_CODES } from "../constants.js";
import { HookBridgeError } from "../errors.js";

async function copyDirectory(sourceDir, targetDir) {
  const entries = await fs.readdir(sourceDir, { withFileTypes: true });
  await fs.mkdir(targetDir, { recursive: true });

  for (const entry of entries) {
    const sourcePath = path.join(sourceDir, entry.name);
    const targetPath = path.join(targetDir, entry.name);

    if (entry.isDirectory()) {
      await copyDirectory(sourcePath, targetPath);
      continue;
    }

    try {
      await fs.access(targetPath);
      throw new HookBridgeError(`Refusing to overwrite existing file: ${path.relative(process.cwd(), targetPath)}`, {
        exitCode: EXIT_CODES.runFailure
      });
    } catch (error) {
      if (error instanceof HookBridgeError) {
        throw error;
      }

      if (error?.code !== "ENOENT") {
        throw error;
      }
    }

    await fs.copyFile(sourcePath, targetPath);
  }
}

export async function runInitCommand(options = {}) {
  const template = options.template ?? "demo-three-flows";
  if (!TEMPLATE_NAMES.includes(template)) {
    throw new HookBridgeError(`Unsupported template "${template}".`, {
      exitCode: EXIT_CODES.configFailure
    });
  }

  const sourceDir = fileURLToPath(new URL(`../../templates/${template}/`, import.meta.url));
  await copyDirectory(sourceDir, process.cwd());

  return {
    template,
    destination: process.cwd()
  };
}
