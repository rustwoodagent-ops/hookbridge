import fs from "node:fs/promises";
import path from "node:path";

const args = process.argv.slice(2);
const outIndex = args.indexOf("--out");
const outFile = outIndex >= 0 ? args[outIndex + 1] : "./.hookbridge/last-summary.md";

const repoRoot = process.env.HOOKBRIDGE_REPO_ROOT ?? process.cwd();
const targetPath = path.resolve(repoRoot, outFile);
await fs.mkdir(path.dirname(targetPath), { recursive: true });

const content = `# Task Summary

- Event: ${process.env.HOOKBRIDGE_EVENT}
- Task ID: ${process.env.HOOKBRIDGE_TASK_ID || "n/a"}
- Files: ${process.env.HOOKBRIDGE_FILES_CSV || "n/a"}
`;

await fs.writeFile(targetPath, content, "utf8");
console.log(`Summary written to ${path.relative(repoRoot, targetPath)}`);
