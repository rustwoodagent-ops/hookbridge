import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";

import { executePlan } from "../src/runners/execute-plan.js";
import { runWebhookAction } from "../src/runners/webhook.js";

test("executePlan stops on first failure when on_failure is stop", async () => {
  const plan = {
    event: "pre-test",
    matchedHooks: [
      {
        id: "stop-now",
        order: 100,
        description: "",
        onFailure: "stop",
        actions: [
          {
            type: "shell",
            run: `${process.execPath} -e "process.exit(1)"`,
            cwd: ".",
            timeoutMs: 5000,
            shell: "bash",
            summary: "shell: fail"
          }
        ]
      },
      {
        id: "never-run",
        order: 200,
        description: "",
        onFailure: "stop",
        actions: [
          {
            type: "shell",
            run: `${process.execPath} -e "console.log('ok')"`,
            cwd: ".",
            timeoutMs: 5000,
            shell: "bash",
            summary: "shell: ok"
          }
        ]
      }
    ]
  };

  const result = await executePlan(
    plan,
    {
      event: "pre-test",
      files: [],
      taskId: "",
      repoRoot: process.cwd(),
      rawContext: {}
    },
    {
      shell: "bash"
    }
  );

  assert.equal(result.status, "failed");
  assert.equal(result.hookResults.length, 1);
  assert.equal(result.halted, true);
});

test("executePlan continues when on_failure is continue", async () => {
  const plan = {
    event: "pre-test",
    matchedHooks: [
      {
        id: "keep-going",
        order: 100,
        description: "",
        onFailure: "continue",
        actions: [
          {
            type: "shell",
            run: `${process.execPath} -e "process.exit(1)"`,
            cwd: ".",
            timeoutMs: 5000,
            shell: "bash",
            summary: "shell: fail"
          }
        ]
      },
      {
        id: "run-after",
        order: 200,
        description: "",
        onFailure: "stop",
        actions: [
          {
            type: "shell",
            run: `${process.execPath} -e "console.log('ok')"`,
            cwd: ".",
            timeoutMs: 5000,
            shell: "bash",
            summary: "shell: ok"
          }
        ]
      }
    ]
  };

  const result = await executePlan(
    plan,
    {
      event: "pre-test",
      files: [],
      taskId: "",
      repoRoot: process.cwd(),
      rawContext: {}
    },
    {
      shell: "bash"
    }
  );

  assert.equal(result.status, "failed");
  assert.equal(result.hookResults.length, 2);
  assert.equal(result.halted, false);
});

test("runWebhookAction posts JSON bodies", async () => {
  const received = await new Promise((resolve, reject) => {
    const server = http.createServer(async (request, response) => {
      let body = "";
      for await (const chunk of request) {
        body += chunk;
      }

      response.writeHead(200, { "Content-Type": "application/json" });
      response.end(JSON.stringify({ ok: true }));
      server.close();
      resolve({
        method: request.method,
        body
      });
    });

    server.listen(0, "127.0.0.1", async () => {
      const { port } = server.address();
      try {
        const result = await runWebhookAction(
          {
            type: "webhook",
            url: `http://127.0.0.1:${port}/hook`,
            method: "POST",
            headers: {},
            body: { hello: "world" },
            cwd: ".",
            timeoutMs: 5000
          },
          {
            summary: "webhook: POST",
            repoRoot: process.cwd()
          }
        );

        assert.equal(result.status, "success");
      } catch (error) {
        server.close();
        reject(error);
      }
    });
  });

  assert.equal(received.method, "POST");
  assert.equal(received.body, JSON.stringify({ hello: "world" }));
});
