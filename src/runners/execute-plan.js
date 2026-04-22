import { interpolateValue } from "../utils.js";
import { runShellAction } from "./shell.js";
import { runScriptAction } from "./script.js";
import { runWebhookAction } from "./webhook.js";

function buildRuntimeEnv(context, hookId) {
  return {
    ...process.env,
    HOOKBRIDGE_EVENT: context.event,
    HOOKBRIDGE_HOOK_ID: hookId,
    HOOKBRIDGE_REPO_ROOT: context.repoRoot,
    HOOKBRIDGE_FILES_CSV: context.files.join(","),
    HOOKBRIDGE_TASK_ID: context.taskId,
    HOOKBRIDGE_CONTEXT_JSON: JSON.stringify(context.rawContext)
  };
}

function interpolateAction(action, env) {
  return interpolateValue(action, env);
}

async function runAction(action, runtime) {
  if (action.type === "shell") {
    return runShellAction(action, runtime);
  }

  if (action.type === "script") {
    return runScriptAction(action, runtime);
  }

  return runWebhookAction(action, runtime);
}

export async function executePlan(plan, context, defaults, { dryRun = false } = {}) {
  const startedAt = Date.now();
  const hookResults = [];
  let halted = false;
  let hadFailure = false;

  for (const hook of plan.matchedHooks) {
    const env = buildRuntimeEnv(context, hook.id);
    const hookResult = {
      id: hook.id,
      order: hook.order,
      description: hook.description,
      onFailure: hook.onFailure,
      status: "success",
      actions: []
    };

    for (const action of hook.actions) {
      const interpolatedAction = interpolateAction(action, env);
      if (dryRun) {
        hookResult.actions.push({
          type: interpolatedAction.type,
          summary: action.summary,
          status: "planned",
          exitCode: 0,
          stdout: "",
          stderr: "",
          durationMs: 0
        });
        continue;
      }

      const result = await runAction(interpolatedAction, {
        env,
        repoRoot: context.repoRoot,
        shell: defaults.shell,
        summary: action.summary
      });

      hookResult.actions.push(result);
      if (result.status === "failed") {
        hookResult.status = "failed";
        hadFailure = true;
        if (hook.onFailure === "stop") {
          halted = true;
          break;
        }
      }
    }

    if (!hookResult.actions.length && dryRun) {
      hookResult.status = "planned";
    } else if (dryRun && hookResult.status === "success") {
      hookResult.status = "planned";
    }

    hookResults.push(hookResult);

    if (halted) {
      break;
    }
  }

  return {
    event: plan.event,
    dryRun,
    matchedCount: plan.matchedHooks.length,
    hookResults,
    status: hadFailure ? "failed" : dryRun ? "planned" : "success",
    halted,
    durationMs: Date.now() - startedAt
  };
}
