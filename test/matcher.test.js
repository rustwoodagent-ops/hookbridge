import test from "node:test";
import assert from "node:assert/strict";

import { hookMatches } from "../src/events/matcher.js";

const hook = {
  id: "format-after-edit",
  event: "post-edit",
  match: {
    files: {
      include: ["**/*.ts"],
      exclude: ["dist/**"]
    }
  }
};

test("hookMatches requires files when file rules are present", () => {
  assert.equal(
    hookMatches(hook, { event: "post-edit", files: [] }),
    false
  );
});

test("hookMatches accepts included files", () => {
  assert.equal(
    hookMatches(hook, { event: "post-edit", files: ["src/demo.ts"] }),
    true
  );
});

test("hookMatches rejects excluded files", () => {
  assert.equal(
    hookMatches(hook, { event: "post-edit", files: ["dist/demo.ts"] }),
    false
  );
});
