import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";

import { loadConfig } from "../src/config/load.js";
import { makeTempRepo, writeFile } from "./helpers.js";

test("loadConfig normalizes defaults and hooks", async () => {
  const repoRoot = await makeTempRepo();
  await writeFile(
    repoRoot,
    "hookbridge.config.yaml",
    `version: 1
hooks:
  - id: format-after-edit
    event: post-edit
    actions:
      - type: shell
        run: echo ok
`
  );

  const { config } = await loadConfig({ repoRoot });
  assert.equal(config.defaults.cwd, ".");
  assert.equal(config.defaults.shell, "bash");
  assert.equal(config.defaults.onFailure, "stop");
  assert.equal(config.hooks[0].order, 100);
});

test("loadConfig rejects duplicate hook ids", async () => {
  const repoRoot = await makeTempRepo();
  await writeFile(
    repoRoot,
    "hookbridge.config.yaml",
    `version: 1
hooks:
  - id: duplicate
    event: post-edit
    actions:
      - type: shell
        run: echo one
  - id: duplicate
    event: pre-test
    actions:
      - type: shell
        run: echo two
`
  );

  await assert.rejects(() => loadConfig({ repoRoot }), /Duplicate hook id "duplicate"/);
});

test("loadConfig rejects hooks without actions", async () => {
  const repoRoot = await makeTempRepo();
  await writeFile(
    repoRoot,
    "hookbridge.config.yaml",
    `version: 1
hooks:
  - id: empty
    event: post-edit
    actions: []
`
  );

  await assert.rejects(() => loadConfig({ repoRoot }), /must define at least one action/);
});
