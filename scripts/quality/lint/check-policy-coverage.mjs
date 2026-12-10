import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { isDeepStrictEqual } from "node:util";
import { checks } from "./checks.mjs";
import plugin from "./plugin.mjs";

export const repositoryRoot = fileURLToPath(
  new URL("../../../", import.meta.url),
);

const markdownFiles = (root, directory) =>
  readdirSync(path.join(root, directory), { withFileTypes: true }).flatMap(
    (entry) =>
      entry.isDirectory()
        ? markdownFiles(root, `${directory}/${entry.name}`)
        : entry.name.endsWith(".md")
          ? [`${directory}/${entry.name}`]
          : [],
  );

export const validateCoverage = (root = repositoryRoot) => {
  const manifest = JSON.parse(
    readFileSync(
      path.join(root, "scripts/quality/lint/policy-coverage.json"),
      "utf8",
    ),
  );
  const files = markdownFiles(root, "ai").sort();
  const errors = [];
  if (manifest.version !== 1) {
    errors.push("Unsupported policy coverage version.");
  }

  for (const file of files) {
    const entry = manifest.sources[file];
    if (!entry) {
      errors.push(`Missing policy coverage: ${file}`);
      continue;
    }

    const digest = createHash("sha256")
      .update(readFileSync(path.join(root, file)))
      .digest("hex");
    if (digest !== entry.sha256) {
      errors.push(
        `Policy changed; review checks/evidence and update coverage: ${file}`,
      );
    }

    if (!Array.isArray(entry.checks) || entry.checks.length === 0) {
      errors.push(`Missing checks: ${file}`);
    }

    for (const check of entry.checks ?? []) {
      if (!checks[check]) {
        errors.push(`Unknown check ${check}: ${file}`);
      }
    }
    if (
      typeof entry.requiresEvidence !== "string" ||
      entry.requiresEvidence.trim().length === 0
    ) {
      errors.push(`Missing semantic evidence requirements: ${file}`);
    }
  }
  for (const file of Object.keys(manifest.sources)) {
    if (!files.includes(file)) {
      errors.push(`Stale policy coverage: ${file}`);
    }
  }
  const common = JSON.parse(
    readFileSync(path.join(root, ".oxlintrc.json"), "utf8"),
  );
  for (const workspace of ["client", "server", "packages/domain"]) {
    const config = JSON.parse(
      readFileSync(path.join(root, workspace, ".oxlintrc.json"), "utf8"),
    );
    const required = Object.keys(plugin.rules).filter((name) =>
      workspace === "client"
        ? name !== "dto-contract"
        : ![
            "pure-model",
            "design-tokens",
            "react-components",
            ...(workspace === "packages/domain" ? ["dto-contract"] : []),
          ].includes(name),
    );
    const rules = { ...common.rules, ...config.rules };
    const requiredPlugins = [
      "typescript",
      "oxc",
      "import",
      "unicorn",
      ...(workspace === "client"
        ? ["react", "react-perf", "vitest"]
        : workspace === "server"
          ? ["jest"]
          : ["vitest"]),
    ];
    for (const name of requiredPlugins) {
      if (!config.plugins?.includes(name)) {
        errors.push(`Missing native ${workspace} plugin ${name}`);
      }
    }
    if (
      config.categories?.correctness !== undefined &&
      config.categories.correctness !== "error"
    ) {
      errors.push(`Workspace weakens correctness category: ${workspace}`);
    }

    const expectedParent =
      workspace === "packages/domain"
        ? "../../.oxlintrc.json"
        : "../.oxlintrc.json";
    if (!config.extends?.includes(expectedParent)) {
      errors.push(`Missing shared Oxlint configuration: ${workspace}`);
    }

    if (common.categories?.correctness !== "error") {
      errors.push("Oxlint correctness category must remain an error.");
    }

    for (const name of required) {
      const allowed = ["review-unknown", "prefer-immutable"].includes(name)
        ? ["warn", "error"]
        : ["error"];
      if (
        !allowed.includes(
          Array.isArray(rules[`budget/${name}`])
            ? rules[`budget/${name}`][0]
            : rules[`budget/${name}`],
        )
      ) {
        errors.push(`Missing active ${workspace} rule budget/${name}`);
      }
    }
    for (const name of [
      "typescript/no-explicit-any",
      "typescript/no-non-null-assertion",
      "no-eval",
      "no-new-func",
      "no-var",
      "prefer-const",
      "import/no-mutable-exports",
    ]) {
      if (rules[name] !== "error") {
        errors.push(`Missing active ${workspace} native rule ${name}`);
      }
    }
    const requiredOptions = {
      "typescript/consistent-type-assertions": [
        "error",
        { assertionStyle: "never" },
      ],
      "typescript/consistent-type-definitions": ["error", "interface"],
      "typescript/ban-ts-comment": [
        "error",
        { "ts-ignore": true, "ts-expect-error": true, "ts-nocheck": true },
      ],
      curly: ["error", "all"],
      eqeqeq: ["error", "always"],
      "budget/blank-line-after-if": [
        "error",
        { blankLine: "always", prev: "if", next: "*" },
      ],
    };
    for (const [name, expected] of Object.entries(requiredOptions)) {
      if (!isDeepStrictEqual(rules[name], expected)) {
        errors.push(`Weakened mandatory ${workspace} native rule ${name}`);
      }
    }
    const mandatory = new Set([
      ...required.map((name) => `budget/${name}`),
      ...Object.keys(requiredOptions),
      "typescript/no-explicit-any",
      "typescript/no-non-null-assertion",
      "no-eval",
      "no-new-func",
    ]);
    for (const override of config.overrides ?? []) {
      for (const [name, value] of Object.entries(override.rules ?? {})) {
        if (mandatory.has(name) && !isDeepStrictEqual(value, rules[name])) {
          errors.push(`Override weakens mandatory ${workspace} rule ${name}`);
        }
      }
    }
    const pluginPath =
      workspace === "packages/domain"
        ? "../../scripts/quality/lint/plugin.mjs"
        : "../scripts/quality/lint/plugin.mjs";
    if (
      !config.jsPlugins?.some(
        (item) => item.name === "budget" && item.specifier === pluginPath,
      )
    ) {
      errors.push(`Missing Budget plugin registration: ${workspace}`);
    }
  }
  return { manifest, files, errors };
};

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const { files, errors } = validateCoverage();
  for (const error of errors) {
    console.error(error);
  }
  console.log(
    `AI policy coverage: ${files.length} documents, ${errors.length} errors. Semantic requirements still need the recorded evidence.`,
  );
  process.exitCode = errors.length === 0 ? 0 : 1;
}
