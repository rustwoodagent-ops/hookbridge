import { DEFAULTS, EXIT_CODES, SUPPORTED_EVENTS } from "../constants.js";
import { HookBridgeError } from "../errors.js";
import { isPlainObject } from "../utils.js";

function configError(message, details) {
  return new HookBridgeError(message, {
    exitCode: EXIT_CODES.configFailure,
    details
  });
}

function requireString(value, label) {
  if (typeof value !== "string" || value.trim() === "") {
    throw configError(`${label} must be a non-empty string.`);
  }

  return value;
}

function requireOptionalStringArray(value, label) {
  if (value === undefined) {
    return [];
  }

  if (!Array.isArray(value) || value.some((item) => typeof item !== "string" || item.trim() === "")) {
    throw configError(`${label} must be an array of non-empty strings.`);
  }

  return value;
}

function normalizeTimeout(value, label, fallback) {
  if (value === undefined) {
    return fallback;
  }

  if (!Number.isInteger(value) || value <= 0) {
    throw configError(`${label} must be a positive integer.`);
  }

  return value;
}

function normalizeFailureMode(value, label, fallback) {
  if (value === undefined) {
    return fallback;
  }

  if (value !== "stop" && value !== "continue") {
    throw configError(`${label} must be "stop" or "continue".`);
  }

  return value;
}

function normalizeDefaults(rawDefaults) {
  if (rawDefaults === undefined) {
    return { ...DEFAULTS };
  }

  if (!isPlainObject(rawDefaults)) {
    throw configError(`defaults must be an object.`);
  }

  const cwd = rawDefaults.cwd === undefined ? DEFAULTS.cwd : requireString(rawDefaults.cwd, "defaults.cwd");
  const shell =
    rawDefaults.shell === undefined ? DEFAULTS.shell : requireString(rawDefaults.shell, "defaults.shell");

  return {
    cwd,
    shell,
    timeoutMs: normalizeTimeout(rawDefaults.timeout_ms, "defaults.timeout_ms", DEFAULTS.timeoutMs),
    onFailure: normalizeFailureMode(rawDefaults.on_failure, "defaults.on_failure", DEFAULTS.onFailure)
  };
}

function normalizeMatch(rawMatch) {
  if (rawMatch === undefined) {
    return undefined;
  }

  if (!isPlainObject(rawMatch)) {
    throw configError(`hook.match must be an object.`);
  }

  if (rawMatch.files === undefined) {
    return undefined;
  }

  if (!isPlainObject(rawMatch.files)) {
    throw configError(`hook.match.files must be an object.`);
  }

  return {
    files: {
      include: requireOptionalStringArray(rawMatch.files.include, "hook.match.files.include"),
      exclude: requireOptionalStringArray(rawMatch.files.exclude, "hook.match.files.exclude")
    }
  };
}

function normalizeAction(rawAction, hookId, defaults) {
  if (!isPlainObject(rawAction)) {
    throw configError(`hook "${hookId}" contains an action that is not an object.`);
  }

  const type = requireString(rawAction.type, `hook "${hookId}" action.type`);
  const cwd = rawAction.cwd === undefined ? defaults.cwd : requireString(rawAction.cwd, `hook "${hookId}" action.cwd`);
  const timeoutMs = normalizeTimeout(
    rawAction.timeout_ms,
    `hook "${hookId}" action.timeout_ms`,
    defaults.timeoutMs
  );

  if (type === "shell") {
    return {
      type,
      run: requireString(rawAction.run, `hook "${hookId}" shell.run`),
      cwd,
      timeoutMs,
      shell: rawAction.shell === undefined ? defaults.shell : requireString(rawAction.shell, `hook "${hookId}" shell.shell`)
    };
  }

  if (type === "script") {
    return {
      type,
      path: requireString(rawAction.path, `hook "${hookId}" script.path`),
      args: requireOptionalStringArray(rawAction.args, `hook "${hookId}" script.args`),
      cwd,
      timeoutMs
    };
  }

  if (type === "webhook") {
    if (rawAction.headers !== undefined && !isPlainObject(rawAction.headers)) {
      throw configError(`hook "${hookId}" webhook.headers must be an object.`);
    }

    const method = rawAction.method === undefined ? "POST" : requireString(rawAction.method, `hook "${hookId}" webhook.method`).toUpperCase();
    const headers = rawAction.headers === undefined ? {} : Object.fromEntries(
      Object.entries(rawAction.headers).map(([key, value]) => [key, requireString(value, `hook "${hookId}" webhook.headers.${key}`)])
    );

    return {
      type,
      url: requireString(rawAction.url, `hook "${hookId}" webhook.url`),
      method,
      headers,
      body: rawAction.body,
      cwd,
      timeoutMs
    };
  }

  throw configError(`hook "${hookId}" uses unsupported action type "${type}".`);
}

function normalizeHook(rawHook, defaults) {
  if (!isPlainObject(rawHook)) {
    throw configError(`Each hook must be an object.`);
  }

  const id = requireString(rawHook.id, "hook.id");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) {
    throw configError(`hook "${id}" must use kebab-case.`);
  }

  const event = requireString(rawHook.event, `hook "${id}" event`);
  if (!SUPPORTED_EVENTS.includes(event)) {
    throw configError(`hook "${id}" uses unsupported event "${event}".`);
  }

  const actionsRaw = rawHook.actions;
  if (!Array.isArray(actionsRaw) || actionsRaw.length === 0) {
    throw configError(`hook "${id}" must define at least one action.`);
  }

  const order = rawHook.order === undefined ? 100 : rawHook.order;
  if (!Number.isInteger(order)) {
    throw configError(`hook "${id}" order must be an integer.`);
  }

  return {
    id,
    event,
    description: rawHook.description === undefined ? "" : requireString(rawHook.description, `hook "${id}" description`),
    order,
    onFailure: normalizeFailureMode(rawHook.on_failure, `hook "${id}" on_failure`, defaults.onFailure),
    match: normalizeMatch(rawHook.match),
    actions: actionsRaw.map((action) => normalizeAction(action, id, defaults))
  };
}

export function normalizeConfig(rawConfig) {
  if (!isPlainObject(rawConfig)) {
    throw configError(`Configuration must be a YAML object.`);
  }

  if (rawConfig.version !== 1) {
    throw configError(`version must equal 1.`);
  }

  if (!Array.isArray(rawConfig.hooks)) {
    throw configError(`hooks must be an array.`);
  }

  const defaults = normalizeDefaults(rawConfig.defaults);
  const hooks = rawConfig.hooks.map((hook) => normalizeHook(hook, defaults));
  const seenIds = new Set();

  for (const hook of hooks) {
    if (seenIds.has(hook.id)) {
      throw configError(`Duplicate hook id "${hook.id}" is not allowed.`);
    }

    seenIds.add(hook.id);
  }

  return {
    version: 1,
    defaults,
    hooks
  };
}
