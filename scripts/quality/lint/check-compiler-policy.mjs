import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(
  new URL("../../../server/package.json", import.meta.url),
);
const ts = require("typescript");
const repositoryRoot = fileURLToPath(new URL("../../../", import.meta.url));

export const compilerConfigs = [
  "client/tsconfig.app.json",
  "client/tsconfig.node.json",
  "client/tsconfig.worker.json",
  "client/tsconfig.eslint.json",
  "client/tsconfig.vault-v2-tests.json",
  "server/tsconfig.json",
  "server/tsconfig.build.json",
  "packages/domain/tsconfig.json",
  "packages/domain/tsconfig.eslint.json",
];

export const validateCompilerPolicy = (root = repositoryRoot) => {
  const errors = [];
  for (const relative of compilerConfigs) {
    const filename = path.join(root, relative);
    const input = ts.readConfigFile(filename, ts.sys.readFile);
    if (input.error) {
      errors.push(
        `${relative}: ${ts.flattenDiagnosticMessageText(input.error.messageText, " ")}`,
      );
      continue;
    }

    const parsed = ts.parseJsonConfigFileContent(
      input.config,
      ts.sys,
      path.dirname(filename),
    );
    // Test fixtures may contain configuration only. Source discovery remains the compiler's job.
    for (const error of parsed.errors.filter(
      (diagnostic) => diagnostic.code !== 18003,
    )) {
      errors.push(
        `${relative}: ${ts.flattenDiagnosticMessageText(error.messageText, " ")}`,
      );
    }
    for (const option of [
      "strict",
      "noUncheckedIndexedAccess",
      "noUnusedLocals",
      "noImplicitOverride",
      "noFallthroughCasesInSwitch",
    ]) {
      if (parsed.options[option] !== true) {
        errors.push(`${relative}: ${option} must remain true.`);
      }
    }
    for (const option of [
      "noImplicitAny",
      "strictNullChecks",
      "strictFunctionTypes",
      "strictBindCallApply",
      "strictPropertyInitialization",
      "noImplicitThis",
      "alwaysStrict",
      "useUnknownInCatchVariables",
      "strictBuiltinIteratorReturn",
    ]) {
      if (parsed.options[option] === false) {
        errors.push(
          `${relative}: ${option} must not override strict mode with false.`,
        );
      }
    }
  }
  return errors;
};

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const errors = validateCompilerPolicy();
  errors.forEach((error) => console.error(error));
  console.log(
    `Compiler policy: ${compilerConfigs.length} configurations, ${errors.length} violations.`,
  );
  process.exitCode = errors.length === 0 ? 0 : 1;
}
