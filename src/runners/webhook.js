import { repoPath } from "../utils.js";

export async function runWebhookAction(action, runtime) {
  const startedAt = Date.now();
  const headers = { ...action.headers };
  const init = {
    method: action.method,
    headers,
    signal: AbortSignal.timeout(action.timeoutMs)
  };

  if (action.body !== undefined && action.method !== "GET") {
    if (typeof action.body === "string") {
      init.body = action.body;
    } else {
      if (!headers["Content-Type"] && !headers["content-type"]) {
        headers["Content-Type"] = "application/json";
      }

      init.body = JSON.stringify(action.body);
    }
  }

  const response = await fetch(action.url, init);
  const responseText = await response.text();
  const success = response.ok;

  return {
    type: action.type,
    summary: runtime.summary,
    status: success ? "success" : "failed",
    exitCode: success ? 0 : 1,
    stdout: responseText,
    stderr: success ? "" : `Webhook returned HTTP ${response.status}.`,
    httpStatus: response.status,
    durationMs: Date.now() - startedAt,
    cwd: repoPath(runtime.repoRoot, action.cwd)
  };
}
