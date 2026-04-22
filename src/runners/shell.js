import { spawn } from "node:child_process";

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

export async function runShellAction(action, runtime) {
  const startedAt = Date.now();
  const child = spawn(action.run, {
    cwd: repoPath(runtime.repoRoot, action.cwd),
    env: runtime.env,
    shell: action.shell,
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
