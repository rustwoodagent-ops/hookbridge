import { loadConfig } from "../config/load.js";
import { buildEventContext } from "../events/context.js";
import { buildExecutionPlan } from "../planner/build-execution-plan.js";
import { executePlan } from "../runners/execute-plan.js";

export async function runEventCommand(options) {
  const { config, configPath } = await loadConfig({
    repoRoot: options.repoRoot ?? process.cwd(),
    configPath: options.configPath
  });

  const context = buildEventContext({
    event: options.event,
    files: options.files ?? [],
    taskId: options.taskId ?? "",
    repoRoot: options.repoRoot ?? process.cwd(),
    rawContext: options.rawContext ?? {}
  });

  const plan = buildExecutionPlan(config, context);
  const result = await executePlan(plan, context, config.defaults, {
    dryRun: Boolean(options.dryRun)
  });

  return {
    config,
    configPath,
    result
  };
}
