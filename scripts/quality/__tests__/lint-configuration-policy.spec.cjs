const { test } = require("node:test");
const assert = require("node:assert/strict");
const {
  mkdtempSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  rmSync,
} = require("node:fs");
const { tmpdir } = require("node:os");
const path = require("node:path");

test("compiler policy checks inherited strict flags and rejects explicit strict-mode opt-outs", async () => {
  const { compilerConfigs, validateCompilerPolicy } =
    await import("../lint/check-compiler-policy.mjs");
  const directory = mkdtempSync(path.join(tmpdir(), "budget-compiler-policy-"));
  try {
    for (const relative of compilerConfigs) {
      const target = path.join(directory, relative);
      mkdirSync(path.dirname(target), { recursive: true });
      writeFileSync(target, readFileSync(relative));
    }
    assert.deepEqual(validateCompilerPolicy(directory), []);
    const target = path.join(directory, "packages/domain/tsconfig.eslint.json");
    const config = JSON.parse(readFileSync(target, "utf8"));
    config.compilerOptions = {
      noUncheckedIndexedAccess: false,
      strictNullChecks: false,
    };
    writeFileSync(target, JSON.stringify(config));
    const errors = validateCompilerPolicy(directory);
    assert.ok(
      errors.some((error) =>
        error.includes("noUncheckedIndexedAccess must remain true"),
      ),
    );
    assert.ok(
      errors.some((error) =>
        error.includes("strictNullChecks must not override strict mode"),
      ),
    );
    rmSync(target);
    assert.ok(
      validateCompilerPolicy(directory).some((error) =>
        error.includes("Cannot read file"),
      ),
    );
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("ESLint policy rejects ignored sources, suppression support, warning-only safety and relaxed exhaustiveness", async () => {
  const { validateEslintConfiguration, validateEslintPolicy } =
    await import("../lint/check-eslint-policy.mjs");
  const { policyRules } = await import("../lint/eslint-policy.mjs");
  const config = {
    linterOptions: { noInlineConfig: true },
    rules: Object.fromEntries(
      Object.entries(policyRules).map(([name, value]) => [
        name,
        [
          value === "warn" ? 1 : 2,
          ...(Array.isArray(value) ? value.slice(1) : []),
        ],
      ]),
    ),
  };
  assert.deepEqual(validateEslintConfiguration(config, "test.ts"), []);
  config.rules["budget/review-unknown"] = [0];
  assert.ok(
    validateEslintConfiguration(config, "test.ts").some((error) =>
      error.includes("budget/review-unknown must remain a review warning"),
    ),
  );
  config.rules["budget/review-unknown"] = [1];

  assert.match(
    validateEslintConfiguration(undefined, "ignored.ts")[0],
    /must not be ignored/,
  );
  config.linterOptions.noInlineConfig = false;
  config.rules["@typescript-eslint/no-floating-promises"] = [1];
  config.rules["@typescript-eslint/switch-exhaustiveness-check"] = [
    2,
    { considerDefaultExhaustiveForUnions: true },
  ];
  const errors = validateEslintConfiguration(config, "test.ts");
  assert.ok(errors.some((error) => error.includes("noInlineConfig")));
  assert.ok(
    errors.some((error) =>
      error.includes("no-floating-promises must remain an error"),
    ),
  );
  assert.ok(errors.some((error) => error.includes("options weaken")));
  assert.deepEqual(
    await validateEslintPolicy(),
    [],
    "Actual production, test and JSX configurations must keep safety checks enabled.",
  );
});
