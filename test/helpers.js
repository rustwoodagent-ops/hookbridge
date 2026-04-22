import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

export async function makeTempRepo(prefix = "hookbridge-test-") {
  return fs.mkdtemp(path.join(os.tmpdir(), prefix));
}

export async function copyDirectory(sourceDir, targetDir) {
  await fs.cp(sourceDir, targetDir, { recursive: true });
}

export async function writeFile(repoRoot, relativePath, content) {
  const targetPath = path.join(repoRoot, relativePath);
  await fs.mkdir(path.dirname(targetPath), { recursive: true });
  await fs.writeFile(targetPath, content, "utf8");
  return targetPath;
}

export async function readFile(repoRoot, relativePath) {
  return fs.readFile(path.join(repoRoot, relativePath), "utf8");
}

export async function runCli(cwd, args, extraEnv = {}) {
  const binPath = path.resolve(process.cwd(), "bin/hookbridge.js");
  try {
    const result = await execFileAsync(process.execPath, [binPath, ...args], {
      cwd,
      env: {
        ...process.env,
        ...extraEnv
      }
    });

    return {
      ...result,
      exitCode: 0
    };
  } catch (error) {
    return {
      stdout: error.stdout ?? "",
      stderr: error.stderr ?? "",
      exitCode: error.code ?? 1
    };
  }
}
