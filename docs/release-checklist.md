# HookBridge v0.1.0 Release Checklist

## Release check

Run:

```bash
npm install
npm run release:check
```

This verifies:

- build
- lint
- tests
- production dependency audit
- `npm pack --dry-run`

## Before publishing

1. Confirm the README hero section is still accurate.
2. Confirm `hookbridge init --template demo-three-flows` installs:
   - `hookbridge.config.yaml`
   - `src/demo.js`
   - demo scripts
3. Confirm the three demo flows still work:
   - `post-edit`
   - `pre-test`
   - `task-complete`
4. Confirm `npm pack --dry-run` does not include unrelated files.
5. Add the real repository metadata to `package.json`:
   - `repository`
   - `homepage`
   - `bugs`
6. Replace any placeholder launch wording with the final repo URL.
7. Copy the release notes from [`docs/releases/v0.1.0.md`](./releases/v0.1.0.md).

## Publish sequence

1. Tag `v0.1.0`
2. Publish package
3. Create GitHub release with the v0.1.0 notes
4. Post the launch copy from [`docs/launch.md`](./launch.md)
5. Add the README GIF and screenshots
