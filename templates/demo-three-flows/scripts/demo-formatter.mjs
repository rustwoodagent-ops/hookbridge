import fs from "node:fs/promises";
import path from "node:path";

const files = (process.env.HOOKBRIDGE_FILES_CSV ?? "")
  .split(",")
  .map((value) => value.trim())
  .filter(Boolean);

if (!files.length) {
  console.log("No files supplied to the formatter.");
  process.exit(0);
}

let formatted = 0;
for (const relativeFile of files) {
  const absoluteFile = path.resolve(process.env.HOOKBRIDGE_REPO_ROOT ?? process.cwd(), relativeFile);
  const current = await fs.readFile(absoluteFile, "utf8");
  const next = `${current
    .replace(/\t/g, "  ")
    .replace(/[ \t]+$/gm, "")
    .replace(/\r\n/g, "\n")
    .trimEnd()}\n`;

  if (current !== next) {
    await fs.writeFile(absoluteFile, next, "utf8");
  }

  formatted += 1;
}

console.log(`Formatted ${formatted} file(s).`);
