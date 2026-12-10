const fs = require("node:fs/promises");
const path = require("node:path");
const { createRequire } = require("node:module");

const repositoryRoot = path.resolve(__dirname, "../..");
const clientRequire = createRequire(
  path.join(repositoryRoot, "client/package.json"),
);
const { Linter } = clientRequire("eslint");
const { parser } = clientRequire("typescript-eslint");
const prettier = clientRequire("prettier");
const linter = new Linter();
const ignored = new Set([
  "node_modules",
  "dist",
  "coverage",
  ".git",
  "test-results",
  "playwright-report",
  "storybook-static",
]);

const formatSource = async (source, filename) => {
  let input = source;
  if (/\.[cm]?[jt]sx?$/.test(filename)) {
    const result = linter.verifyAndFix(
      source,
      [
        {
          files: ["**/*.{ts,tsx,mts,cts,js,jsx,mjs,cjs}"],
          languageOptions: {
            parser,
            ecmaVersion: "latest",
            sourceType: "module",
            parserOptions: { ecmaFeatures: { jsx: true } },
          },
          linterOptions: { noInlineConfig: true },
          rules: {
            curly: ["error", "all"],
            "padding-line-between-statements": [
              "error",
              { blankLine: "always", prev: "if", next: "*" },
            ],
          },
        },
      ],
      { filename: path.basename(filename) },
    );
    const errors = result.messages.filter((message) => message.severity === 2);
    if (errors.length > 0) {
      throw new Error(
        `${filename}: ${errors.map((error) => error.message).join("; ")}`,
      );
    }

    input = result.output;
  }

  const config = await prettier.resolveConfig(filename);
  return prettier.format(input, { ...config, filepath: filename });
};

const sourceFiles = async (target) => {
  const stat = await fs.stat(target);
  if (!stat.isDirectory()) {
    return [target];
  }

  const files = [];
  for (const entry of await fs.readdir(target, { withFileTypes: true })) {
    if (ignored.has(entry.name)) {
      continue;
    }

    const filename = path.join(target, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await sourceFiles(filename)));
    } else if (/\.[cm]?[jt]sx?$/.test(entry.name)) {
      files.push(filename);
    }
  }
  return files;
};

const run = async () => {
  const args = process.argv.slice(2);
  const check = args.includes("--check");
  const targets = args.filter((arg) => arg !== "--check");
  if (targets.some((arg) => arg.startsWith("--"))) {
    throw new Error(
      "Usage: format-source.cjs [--check] [files or directories]",
    );
  }

  const roots =
    targets.length > 0
      ? targets.map((target) => path.resolve(target))
      : ["client/src", "server/src", "server/test", "packages/domain/src"].map(
          (target) => path.join(repositoryRoot, target),
        );
  const files = [
    ...new Set((await Promise.all(roots.map(sourceFiles))).flat()),
  ].sort();
  let changed = 0;
  for (const file of files) {
    const source = await fs.readFile(file, "utf8");
    const formatted = await formatSource(source, file);
    if (source === formatted) {
      continue;
    }

    changed += 1;
    if (check) {
      if (changed <= 20) {
        console.error(
          `Needs formatting: ${path.relative(repositoryRoot, file)}`,
        );
      }
    } else {
      await fs.writeFile(file, formatted);
    }
  }
  console.log(
    `Formatting: ${files.length} files, ${changed} ${check ? "need changes" : "updated"} (braces and blank lines, then Prettier).`,
  );
  process.exitCode = check && changed > 0 ? 1 : 0;
};

module.exports = { formatSource };
if (require.main === module) {
  run().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
