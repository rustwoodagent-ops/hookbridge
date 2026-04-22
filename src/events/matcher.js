import path from "node:path";

import { toPosixPath } from "../utils.js";

function matchesAny(file, patterns) {
  return patterns.some((pattern) => path.matchesGlob(file, pattern));
}

function fileRulesMatch(files, rules) {
  if (!files.length) {
    return false;
  }

  return files.some((file) => {
    const normalizedFile = toPosixPath(file);
    const included = rules.include.length ? matchesAny(normalizedFile, rules.include) : true;
    const excluded = rules.exclude.length ? matchesAny(normalizedFile, rules.exclude) : false;
    return included && !excluded;
  });
}

export function hookMatches(hook, context) {
  if (hook.event !== context.event) {
    return false;
  }

  if (!hook.match?.files) {
    return true;
  }

  return fileRulesMatch(context.files, hook.match.files);
}
