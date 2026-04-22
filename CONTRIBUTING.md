# Contributing

HookBridge is intentionally narrow: deterministic, inspectable hooks for Codex workflows.

Please keep contributions aligned with that wedge.

## Before opening a PR

1. Keep the scope tight.
2. Avoid turning HookBridge into an agent, orchestration framework, or cloud platform.
3. Prefer visible, local-first behaviour over hidden automation.
4. Preserve deterministic execution and clear failure reporting.

## Local setup

```bash
npm install
npm run build
npm run lint
npm test
```

## Contribution priorities

- README and demo clarity
- install and quickstart polish
- deterministic matching and execution behaviour
- inspectable logs and failure handling
- small, reusable hook-pack examples

## Out of scope for now

- multi-agent features
- remote control planes
- large orchestration abstractions
- vague “AI automation platform” features

## Issue reports

When reporting a bug, include:

- Node version
- operating system
- `hookbridge.config.yaml`
- command run
- expected behaviour
- actual behaviour

## Pull request guidance

- keep changes small and reviewable
- update the README or docs when behaviour changes
- add or update tests for user-visible behaviour
- run `npm run release:check` before handing off a release-facing change
