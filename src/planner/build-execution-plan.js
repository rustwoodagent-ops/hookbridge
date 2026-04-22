import { hookMatches } from "../events/matcher.js";

export function describeAction(action) {
  if (action.type === "shell") {
    return `shell: ${action.run}`;
  }

  if (action.type === "script") {
    const args = action.args.length ? ` ${action.args.join(" ")}` : "";
    return `script: ${action.path}${args}`;
  }

  return `webhook: ${action.method} ${action.url}`;
}

export function buildExecutionPlan(config, context) {
  const matchedHooks = config.hooks
    .filter((hook) => hookMatches(hook, context))
    .sort((left, right) => left.order - right.order || left.id.localeCompare(right.id));

  return {
    event: context.event,
    matchedHooks: matchedHooks.map((hook) => ({
      ...hook,
      actions: hook.actions.map((action, index) => ({
        ...action,
        index,
        summary: describeAction(action)
      }))
    }))
  };
}
