import test from "node:test";
import assert from "node:assert/strict";

import { buildExecutionPlan } from "../src/planner/build-execution-plan.js";

test("buildExecutionPlan sorts hooks by order and id", () => {
  const config = {
    hooks: [
      {
        id: "z-hook",
        event: "post-edit",
        order: 100,
        onFailure: "stop",
        actions: [{ type: "shell", run: "echo z" }]
      },
      {
        id: "a-hook",
        event: "post-edit",
        order: 100,
        onFailure: "stop",
        actions: [{ type: "shell", run: "echo a" }]
      },
      {
        id: "first",
        event: "post-edit",
        order: 50,
        onFailure: "stop",
        actions: [{ type: "shell", run: "echo first" }]
      }
    ]
  };

  const plan = buildExecutionPlan(config, {
    event: "post-edit",
    files: []
  });

  assert.deepEqual(
    plan.matchedHooks.map((hook) => hook.id),
    ["first", "a-hook", "z-hook"]
  );
});
