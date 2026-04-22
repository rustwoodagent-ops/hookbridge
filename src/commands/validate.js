import { loadConfig } from "../config/load.js";

export async function runValidateCommand(options = {}) {
  return loadConfig({
    repoRoot: options.repoRoot ?? process.cwd(),
    configPath: options.configPath
  });
}
