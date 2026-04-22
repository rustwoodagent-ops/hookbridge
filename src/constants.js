export const CONFIG_FILENAME = "hookbridge.config.yaml";

export const DEFAULTS = {
  cwd: ".",
  shell: "bash",
  timeoutMs: 300000,
  onFailure: "stop"
};

export const EXIT_CODES = {
  success: 0,
  runFailure: 1,
  configFailure: 2
};

export const TEMPLATE_NAMES = ["demo-three-flows"];

export const SUPPORTED_EVENTS = [
  "pre-edit",
  "post-edit",
  "pre-command",
  "post-command",
  "pre-test",
  "post-test",
  "task-complete",
  "pr-ready"
];
