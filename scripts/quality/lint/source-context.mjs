import path from "node:path";
import { readFileSync } from "node:fs";

const backendPaths = JSON.parse(
  readFileSync(
    new URL("../../../server/tsconfig.json", import.meta.url),
    "utf8",
  ),
).compilerOptions.paths;

export const sourceContext = (context) => {
  const filename = path.resolve(context.filename).replaceAll("\\", "/");
  const match = filename.match(
    /\/(client|server|packages\/domain)\/(?:src|test)\/(.*)$/,
  );
  return {
    filename,
    workspace: match?.[1],
    source: match?.[2] ?? "",
    basename: path.basename(filename),
    test:
      /\.(spec|test|e2e-spec)\.tsx?$/.test(filename) ||
      filename.includes("/server/test/"),
    story: /\.stories\.tsx?$/.test(filename),
  };
};

export const importTarget = (value, file) => {
  if (typeof value !== "string") {
    return undefined;
  }

  if (value.startsWith(".")) {
    const resolved = path
      .resolve(path.dirname(file.filename), value)
      .replaceAll("\\", "/");
    const target = resolved.match(
      /\/(client|server|packages\/domain)\/src\/(.*)$/,
    );
    if (target?.[1] === "packages/domain") {
      return `shared/domain/${target[2]}`;
    }

    return target?.[2];
  }

  if (
    file.workspace === "client" &&
    /^#(app|pages|features|model|shared)\//.test(value)
  ) {
    return value.slice(1);
  }

  if (value === "@budget/domain") {
    return "shared/domain";
  }

  if (value.startsWith("#domain/")) {
    return `shared/domain/${value.slice(8)}`;
  }

  if (file.workspace === "server") {
    for (const [alias, targets] of Object.entries(backendPaths)) {
      if (!alias.startsWith("@") || !alias.endsWith("/*")) {
        continue;
      }

      const prefix = alias.slice(0, -1);
      if (value.startsWith(prefix)) {
        return targets[0].replace("*", value.slice(prefix.length));
      }
    }
  }

  return undefined;
};

export const importVisitors = (check) => ({
  ImportDeclaration: (node) => check(node, node.source.value),
  ExportNamedDeclaration: (node) => {
    if (node.source) {
      check(node, node.source.value);
    }
  },
  ExportAllDeclaration: (node) => check(node, node.source.value),
  ImportExpression: (node) => check(node, node.source.value),
  TSImportType: (node) =>
    check(node, node.argument?.value ?? node.argument?.literal?.value),
  CallExpression: (node) => {
    if (node.callee.type === "Identifier" && node.callee.name === "require") {
      check(node, node.arguments[0]?.value);
    }
  },
});

export const ruleMeta = (description) => ({
  type: "problem",
  docs: { description },
  schema: [],
});
