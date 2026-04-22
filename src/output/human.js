import path from "node:path";

export function renderValidationSummary({ configPath, config }) {
  const events = [...new Set(config.hooks.map((hook) => hook.event))];
  return [
    `Loaded config: ${path.basename(configPath)}`,
    `Hooks: ${config.hooks.length}`,
    `Events: ${events.length ? events.join(", ") : "none"}`,
    "Result: valid"
  ].join("\n");
}

export function renderRunSummary({ configPath, result }) {
  const lines = [
    `Loaded config: ${path.basename(configPath)}`,
    `Event: ${result.event}`,
    `Matched hooks: ${result.matchedCount}`
  ];

  result.hookResults.forEach((hook, index) => {
    lines.push(`${index + 1}. ${hook.id}`);
    if (hook.description) {
      lines.push(`   ${hook.description}`);
    }

    for (const action of hook.actions) {
      lines.push(`  -> ${action.summary}`);
      lines.push(`     result: ${action.status}`);
      if (action.stderr) {
        lines.push(`     stderr: ${action.stderr.trim()}`);
      }
    }
  });

  if (!result.hookResults.length) {
    lines.push("No hooks matched.");
  }

  lines.push(`Result: ${result.status}`);
  return lines.join("\n");
}
