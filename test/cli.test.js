import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";

import { makeTempRepo, readFile, runCli } from "./helpers.js";

test("init installs the demo template", async () => {
  const repoRoot = await makeTempRepo();
  const result = await runCli(repoRoot, ["init", "--template", "demo-three-flows"]);

  assert.equal(result.exitCode, 0);
  const configPath = path.join(repoRoot, "hookbridge.config.yaml");
  await fs.access(configPath);
  await fs.access(path.join(repoRoot, "src/demo.js"));
});

test("validate reports a valid config", async () => {
  const repoRoot = await makeTempRepo();
  await runCli(repoRoot, ["init", "--template", "demo-three-flows"]);

  const result = await runCli(repoRoot, ["validate"]);
  assert.equal(result.exitCode, 0);
  assert.match(result.stdout, /Result: valid/);
});

test("demo flows run end to end", async () => {
  const repoRoot = await makeTempRepo();
  await runCli(repoRoot, ["init", "--template", "demo-three-flows"]);
  await fs.writeFile(path.join(repoRoot, "src/demo.js"), "function test(){\n\tconsole.log('x')   \n}\n", "utf8");

  const postEdit = await runCli(repoRoot, ["run", "--event", "post-edit", "--file", "src/demo.js"]);
  assert.equal(postEdit.exitCode, 0);
  assert.match(postEdit.stdout, /Matched hooks: 1/);
  const formatted = await readFile(repoRoot, "src/demo.js");
  assert.match(formatted, /  console\.log/);

  const preTest = await runCli(repoRoot, ["run", "--event", "pre-test"]);
  assert.equal(preTest.exitCode, 0);
  assert.match(preTest.stdout, /Result: success/);

  const taskComplete = await runCli(repoRoot, ["run", "--event", "task-complete", "--task-id", "demo-001"]);
  assert.equal(taskComplete.exitCode, 0);
  const summary = await readFile(repoRoot, ".hookbridge/last-summary.md");
  assert.match(summary, /Task ID: demo-001/);
});

test("dry run does not mutate files", async () => {
  const repoRoot = await makeTempRepo();
  await runCli(repoRoot, ["init", "--template", "demo-three-flows"]);
  const target = path.join(repoRoot, "src/demo.js");
  const before = "function test(){\n\tconsole.log('x')   \n}\n";
  await fs.writeFile(target, before, "utf8");

  const result = await runCli(repoRoot, ["run", "--event", "post-edit", "--file", "src/demo.js", "--dry-run"]);
  assert.equal(result.exitCode, 0);
  assert.match(result.stdout, /Result: planned/);
  const after = await fs.readFile(target, "utf8");
  assert.equal(after, before);
});
