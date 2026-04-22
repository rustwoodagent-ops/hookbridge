import path from "node:path";
import { fileURLToPath } from "node:url";

export function isPlainObject(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

export function repoPath(repoRoot, target = ".") {
  if (!target) {
    return repoRoot;
  }

  return path.isAbsolute(target) ? target : path.resolve(repoRoot, target);
}

export function toPosixPath(value) {
  return value.split(path.sep).join(path.posix.sep);
}

export function interpolateValue(value, env) {
  if (typeof value === "string") {
    return value.replace(/\$\{([A-Z0-9_]+)\}/g, (_match, key) => env[key] ?? "");
  }

  if (Array.isArray(value)) {
    return value.map((item) => interpolateValue(item, env));
  }

  if (isPlainObject(value)) {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, interpolateValue(item, env)])
    );
  }

  return value;
}

export function packageRootFrom(importMetaUrl) {
  return path.resolve(path.dirname(fileURLToPath(importMetaUrl)), "..");
}

export async function pathExists(targetPath) {
  try {
    await import("node:fs/promises").then(({ access }) => access(targetPath));
    return true;
  } catch {
    return false;
  }
}
