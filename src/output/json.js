export function toJsonPayload({ configPath, config, result }) {
  return {
    configPath,
    hooks: config.hooks.length,
    result
  };
}
