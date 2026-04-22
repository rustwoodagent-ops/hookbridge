# HookBridge

HookBridge makes Codex workflows programmable with deterministic hooks.

HookBridge is a local-first CLI for attaching deterministic, inspectable hooks to Codex workflow events. Drop in a YAML config, run one command, and see exactly what happened.

## What problem it solves

Codex is strong at execution, but repo-local workflow control is usually ad hoc.

Teams end up stitching together one-off shell commands, manual checklists, and undocumented repo rules for things like:

- formatting after edits
- safety checks before tests
- summary generation when tasks complete
- repo-specific workflow policy

HookBridge keeps that automation **local, visible, deterministic, and inspectable**. You commit one config file into the repo, trigger a known event, and see exactly which hooks matched and what ran.

## 30-second demo

1. Install HookBridge into a repo.
2. Drop in a repo-local hook config and demo scripts.
3. Trigger the three demo flows:
   - `post-edit` -> run formatter
   - `pre-test` -> run safety check
   - `task-complete` -> generate summary

Example command:

```bash
npx hookbridge run --event post-edit --file src/demo.js
```

Example output:

```text
Loaded config: hookbridge.config.yaml
Event: post-edit
Matched hooks: 1
1. format-after-edit
   Run the demo formatter after Codex edits
  -> shell: node ./scripts/demo-formatter.mjs
     result: success
Result: success
```

That is the product wedge: **HookBridge makes Codex feel programmable within minutes.**

## Quickstart

### From source today

```bash
npm install
npx hookbridge init --template demo-three-flows
npx hookbridge validate
npx hookbridge run --event post-edit --file src/demo.js
npx hookbridge run --event pre-test
npx hookbridge run --event task-complete --task-id demo-001
```

### Expected install flow after publish

```bash
npm i -D hookbridge
npx hookbridge init --template demo-three-flows
npx hookbridge validate
npx hookbridge run --event post-edit --file src/demo.js
```

The included demo template installs:

- `hookbridge.config.yaml`
- `src/demo.js`
- `scripts/demo-formatter.mjs`
- `scripts/safety-check.sh`
- `scripts/task-summary.mjs`

Requires Node `>=20`.

## Supported events

- `pre-edit`
- `post-edit`
- `pre-command`
- `post-command`
- `pre-test`
- `post-test`
- `task-complete`
- `pr-ready`

The MVP only demonstrates these three flows:

- `post-edit`
- `pre-test`
- `task-complete`

## Example hook config

```yaml
version: 1

defaults:
  cwd: .
  shell: bash
  timeout_ms: 300000
  on_failure: stop

hooks:
  - id: format-after-edit
    event: post-edit
    description: Run the demo formatter after Codex edits
    order: 100
    match:
      files:
        include:
          - "**/*.{js,jsx,ts,tsx,json,md,yml,yaml}"
        exclude:
          - "dist/**"
          - "node_modules/**"
    actions:
      - type: shell
        run: node ./scripts/demo-formatter.mjs

  - id: safety-before-test
    event: pre-test
    description: Run a repo safety check before tests
    order: 100
    actions:
      - type: script
        path: ./scripts/safety-check.sh

  - id: summary-on-task-complete
    event: task-complete
    description: Generate a markdown summary when a task completes
    order: 100
    actions:
      - type: script
        path: ./scripts/task-summary.mjs
        args:
          - --out
          - ./.hookbridge/last-summary.md
```

### Config rules

- `version` must equal `1`
- hooks match by exact `event`
- hooks execute in deterministic order: `order ASC`, then `id ASC`
- actions execute in declared array order
- `on_failure` supports `stop` and `continue`
- string fields support `${ENV_VAR}` interpolation

## Example automations

### 1. Post-edit -> run formatter

```bash
npx hookbridge run --event post-edit --file src/demo.js
```

This runs the demo formatter only when a changed file matches the hook’s include/exclude rules.

### 2. Pre-test -> run safety check

```bash
npx hookbridge run --event pre-test
```

This verifies the repo is in a safe state before tests run.

### 3. Task-complete -> generate summary

```bash
npx hookbridge run --event task-complete --task-id demo-001
```

This writes a markdown summary artifact to `./.hookbridge/last-summary.md`.

### JSON and dry-run output

```bash
npx hookbridge run --event post-edit --file src/demo.js --dry-run
npx hookbridge run --event post-edit --file src/demo.js --json
```

## Why this matters for Codex teams

HookBridge is intentionally narrow.

It does **not** try to become:

- another coding agent
- a multi-agent operating system
- a cloud automation platform
- a heavy orchestration framework

It gives Codex teams a lightweight way to add:

- deterministic repo rules
- visible post-task automation
- shared policy steps
- reusable hook packs committed into repos

The key design principle is simple: **Codex workflows should feel programmable without becoming opaque.**

## Deterministic execution and failure behaviour

- hooks match by exact event name
- file-based hooks only match when a provided `--file` value matches the include/exclude rules
- hooks execute in deterministic order: `order ASC`, then `id ASC`
- actions execute in declared array order
- `on_failure: stop` halts the run immediately
- `on_failure: continue` keeps running later hooks, then exits non-zero at the end
- `--dry-run` prints the execution plan without side effects
- `--json` returns structured output for machine consumption

## Roadmap

- reusable starter hook packs
- richer matchers and event context
- Codex integration helpers
- GitHub Action wrapper for repo automation
- more policy-oriented examples
- zero drift from the deterministic local-first model

## Development

```bash
npm install
npm run build
npm run lint
npm test
```

The current repo ships:

- the CLI under [`src/`](./src)
- the installable demo template under [`templates/demo-three-flows/`](./templates/demo-three-flows)
- runnable examples under [`examples/`](./examples)
- CI under [`.github/workflows/ci.yml`](./.github/workflows/ci.yml)
- contributor guidance in [`CONTRIBUTING.md`](./CONTRIBUTING.md)
- launch assets under [`docs/launch.md`](./docs/launch.md)
- release assets under [`docs/release-checklist.md`](./docs/release-checklist.md) and [`docs/releases/v0.1.0.md`](./docs/releases/v0.1.0.md)
