import fs from "node:fs/promises";

const requiredPaths = [
  "package.json",
  "bin/hookbridge.js",
  "src/cli.js",
  "templates/demo-three-flows/hookbridge.config.yaml",
  "README.md"
];

for (const target of requiredPaths) {
  await fs.access(new URL(`../${target}`, import.meta.url));
}

console.log("HookBridge build check passed.");
