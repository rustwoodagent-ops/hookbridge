# HookBridge Launch Assets

## Launch angle

Primary positioning:

**Make Codex workflows programmable with deterministic hooks.**

Supporting line:

**HookBridge adds a visible, repo-local workflow-control layer around Codex events without turning into another agent or orchestration framework.**

## GitHub release draft

### Title

`HookBridge v0.1.0 — Deterministic Hooks for Codex Workflows`

### Subtitle

`A local-first CLI for attaching deterministic, inspectable hooks to Codex workflow events.`

### Body

HookBridge is a local-first CLI for attaching deterministic, inspectable hooks to Codex workflow events.

v0.1.0 includes:

- repo-local `hookbridge.config.yaml`
- deterministic hook matching and ordering
- `shell`, `script`, and `webhook` actions
- `init`, `validate`, and `run`
- `--dry-run` planning
- `--json` output
- three demo flows:
  - `post-edit` -> formatter
  - `pre-test` -> safety check
  - `task-complete` -> summary

Quick install:

```bash
npm i -D hookbridge
npx hookbridge init --template demo-three-flows
npx hookbridge validate
```

Quick example:

```bash
npx hookbridge run --event post-edit --file src/demo.js
```

Current scope is intentionally narrow: HookBridge is a deterministic workflow-control layer for Codex workflows, not a full orchestration framework.

## First 7 GitHub issues

### 1. Bootstrap CLI repo, build, test, and CI

- create the package metadata
- add the `hookbridge` bin entry
- wire CI for build, lint, and tests
- confirm local contributor setup works with `npm install`

### 2. Implement `hookbridge.config.yaml` loading and validation

- parse YAML config
- validate version, hooks, actions, and defaults
- reject duplicate hook ids and unsupported events
- return actionable config errors

### 3. Implement event context, matcher, and execution planner

- support exact event matching
- support file include/exclude matching
- sort hooks by `order`, then `id`
- expose a dry-run plan before execution

### 4. Implement action runners and output logging

- add `shell`, `script`, and `webhook` runners
- capture stdout, stderr, duration, and status
- print clear human-readable output
- support JSON output for machine consumption

### 5. Add failure policy and deterministic runtime behavior

- support `stop` and `continue`
- exit `0` for success
- exit `1` for runtime failures
- exit `2` for config and CLI input failures

### 6. Add demo template and starter hook packs

- ship the three-flow demo template
- add pack snippets for formatting, safety, and summary hooks
- make `hookbridge init --template demo-three-flows` usable immediately

### 7. Finalise README, demo narrative, and launch copy

- tighten the README around the three demo flows
- keep the product wedge narrow
- prepare launch copy for GitHub, X, and Reddit
- make the first impression obvious in one screen

## 30-second demo script

Use this exact sequence for GIFs, terminal capture, or launch threads.

### Setup

```bash
npx hookbridge init --template demo-three-flows
npx hookbridge validate
```

### Flow 1: post-edit -> formatter

```bash
npx hookbridge run --event post-edit --file src/demo.js
```

Expected output shape:

```text
Loaded config: hookbridge.config.yaml
Event: post-edit
Matched hooks: 1
1. format-after-edit
  -> shell: node ./scripts/demo-formatter.mjs
     result: success
Result: success
```

### Flow 2: pre-test -> safety check

```bash
npx hookbridge run --event pre-test
```

### Flow 3: task-complete -> summary

```bash
npx hookbridge run --event task-complete --task-id demo-001
```

Close on:

`HookBridge makes Codex workflows programmable with deterministic hooks.`

## Channel copy

### GitHub

Repo description:

`Make Codex workflows programmable with deterministic hooks.`

Repo one-liner:

`HookBridge is a local-first CLI for attaching deterministic, inspectable hooks to Codex workflow events.`

Repo social preview headline:

`Deterministic hooks for Codex workflows`

Repo social preview subheadline:

`Local-first. Repo-local. Inspectable.`

Alternative repo description options:

`Deterministic hooks for Codex workflows.`

`Local-first workflow hooks for Codex.`

`Repo-local hook automation for Codex workflows.`

`A deterministic hook/event layer for Codex workflows.`

Launch post:

`Codex is great at execution, but repo-local workflow control is still mostly ad hoc.`

`HookBridge is a local-first CLI that adds deterministic hooks to Codex workflow events like post-edit, pre-test, and task-complete.`

`Drop in a YAML file, run one command, and see exactly what happened.`

### X

Post draft:

`Codex is great at execution. What’s missing is programmable workflow control.`

`HookBridge adds deterministic repo-local hooks for events like post-edit, pre-test, and task-complete.`

`Drop in a YAML file. Run one command. See exactly what happened.`

### Reddit

Title:

`Built a local-first hook system for Codex workflows`

Body angle:

- local-first
- deterministic
- repo-local config
- no cloud control plane
- no “AI automation platform” language
- practical examples: formatter, safety check, task summary

### Short discussion comment angle

`The useful part here is not "AI orchestration". It’s making common Codex workflow rules visible and repeatable at the repo level. HookBridge stays narrow on purpose: deterministic hooks, local config, and obvious execution logs.`

## Visual asset plan

### 1. README hero GIF

Show this sequence in one terminal capture:

1. `npx hookbridge init --template demo-three-flows`
2. `npx hookbridge validate`
3. `npx hookbridge run --event post-edit --file src/demo.js`
4. briefly show the formatted `src/demo.js`
5. `npx hookbridge run --event pre-test`
6. `npx hookbridge run --event task-complete --task-id demo-001`
7. briefly show `./.hookbridge/last-summary.md`

Place this immediately under the opening problem statement in the README.

### 2. Screenshot: hook config

Show:

- `hookbridge.config.yaml`
- the three demo hooks
- the exact event names

Place this after the quickstart.

### 3. Screenshot: deterministic run output

Show:

- matched hook count
- hook id
- action summary
- success result

Place this after the 30-second demo section.

### 4. Screenshot: generated summary artifact

Show:

- the `task-complete` command
- the resulting markdown summary file

Place this near the example automations section.

## Final publish recommendation

Polish one more small thing, then publish:

- add the real repository metadata to `package.json`
- remove the remaining `:Zone.Identifier` junk files from the repo before the first public push

After that, HookBridge is ready for a clean v0.1.0 release.
