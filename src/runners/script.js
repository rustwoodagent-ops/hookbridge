import { spawn } from "node:child_process";
import path from "node:path";

import { repoPath } from "../utils.js";

function collectStream(stream) {
  return new Promise((resolve) => {
    let data = "";
    stream.setEncoding("utf8");
    stream.on("data", (chunk) => {
      data += chunk;
    });
    stream.on("end", () => resolve(data));
  });
}

function resolveScriptCommand(action, runtime) {
  const absolutePath = repoPath(runtime.repoRoot, action.path);
  const extension = path.extname(absolutePath);

  if (extension === ".js" || extension === ".mjs" || extension === ".cjs") {
    return {
      command: process.execPath,
      args: [absolutePath, ...action.args]
    };
  }

  if (extension === ".sh" || extension === ".bash") {
    return {
      command: runtime.shell,
      args: [absolutePath, ...action.args]
    };
  }

  return {
    command: absolutePath,
    args: action.args
  };
}

export async function runScriptAction(action, runtime) {
  const startedAt = Date.now();
  const resolved = resolveScriptCommand(action, runtime);
  const child = spawn(resolved.command, resolved.args, {
    cwd: repoPath(runtime.repoRoot, action.cwd),
    env: runtime.env,
    stdio: ["ignore", "pipe", "pipe"],
    timeout: action.timeoutMs
  });

  const stdoutPromise = collectStream(child.stdout);
  const stderrPromise = collectStream(child.stderr);

  const exitCode = await new Promise((resolve, reject) => {
    child.on("error", reject);
    child.on("close", (code) => resolve(code ?? 1));
  });

  const [stdout, stderr] = await Promise.all([stdoutPromise, stderrPromise]);

  return {
    type: action.type,
    summary: runtime.summary,
    status: exitCode === 0 ? "success" : "failed",
    exitCode,
    stdout,
    stderr,
    durationMs: Date.now() - startedAt
  };
}
