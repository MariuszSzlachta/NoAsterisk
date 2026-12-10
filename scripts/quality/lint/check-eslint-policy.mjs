import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { policyRules } from "./eslint-policy.mjs";

const repositoryRoot = fileURLToPath(new URL("../../../", import.meta.url));
const includesExpected = (actual, expected) => {
  if (Array.isArray(expected)) {
    return (
      Array.isArray(actual) &&
      expected.every((value, index) => includesExpected(actual[index], value))
    );
  }

  if (expected !== null && typeof expected === "object") {
    return (
      actual !== null &&
      typeof actual === "object" &&
      Object.entries(expected).every(([key, value]) =>
        includesExpected(actual[key], value),
      )
    );
  }

  return actual === expected;
};

export const validateEslintConfiguration = (config, label) => {
  if (!config) {
    return [`${label}: source must not be ignored by ESLint.`];
  }

  const errors = [];
  if (config.linterOptions?.noInlineConfig !== true) {
    errors.push(`${label}: noInlineConfig must remain true.`);
  }

  for (const [name, required] of Object.entries(policyRules)) {
    const actual = config.rules?.[name];
    const level = Array.isArray(required) ? required[0] : required;
    const minimum = level === "warn" ? 1 : 2;
    if (!Array.isArray(actual) || actual[0] < minimum) {
      errors.push(
        `${label}: ${name} must remain ${minimum === 1 ? "a review warning or error" : "an error"}.`,
      );
      continue;
    }

    if (
      Array.isArray(required) &&
      !includesExpected(actual.slice(1), required.slice(1))
    ) {
      errors.push(`${label}: ${name} options weaken the engineering policy.`);
    }
  }
  return errors;
};

export const validateEslintPolicy = async (root = repositoryRoot) => {
  const errors = [];
  for (const workspace of ["client", "server", "packages/domain"]) {
    const require = createRequire(path.join(root, workspace, "package.json"));
    const { ESLint } = require("eslint");
    const eslint = new ESLint({ cwd: path.join(root, workspace) });
    const probes = [
      "src/__policy__/probe.ts",
      "src/__policy__/probe.spec.ts",
      ...(workspace === "client" ? ["src/__policy__/Probe.tsx"] : []),
    ];
    for (const probe of probes) {
      errors.push(
        ...validateEslintConfiguration(
          await eslint.calculateConfigForFile(probe),
          `${workspace}/${probe}`,
        ),
      );
    }
  }
  return errors;
};

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const errors = await validateEslintPolicy();
  errors.forEach((error) => console.error(error));
  console.log(
    `ESLint policy: production, tests and JSX checked; ${errors.length} violations.`,
  );
  process.exitCode = errors.length === 0 ? 0 : 1;
}
