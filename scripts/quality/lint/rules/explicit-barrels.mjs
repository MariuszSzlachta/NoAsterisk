import { importVisitors, ruleMeta, sourceContext } from "../source-context.mjs";

export default {
  meta: ruleMeta(
    "Only explicit sibling re-exports may use relative project paths.",
  ),
  create: (context) => {
    const file = sourceContext(context);
    if (!file.workspace) {
      return {};
    }

    const barrel = file.basename === "index.ts";
    return {
      ...importVisitors((node, value) => {
        if (typeof value !== "string" || !value.startsWith(".")) {
          return;
        }

        // Stylesheets are assets rather than TypeScript unit dependencies.
        if (node.type === "ImportDeclaration" && /\.css$/.test(value)) {
          return;
        }

        if (
          barrel &&
          node.type === "ExportNamedDeclaration" &&
          /^\.\/[^/]+$/.test(value)
        ) {
          return;
        }

        context.report({
          node,
          message:
            "Use a configured project alias. Relative paths are allowed only for explicit sibling barrel re-exports.",
        });
      }),
      ExportAllDeclaration: (node) =>
        context.report({
          node,
          message:
            "Wildcard re-exports are forbidden; name the public symbols explicitly.",
        }),
      Program: (node) => {
        if (!barrel && file.basename !== "types.ts") {
          return;
        }

        for (const statement of node.body) {
          const declaration =
            statement.type === "ExportNamedDeclaration"
              ? statement.declaration
              : statement;
          const typeOnly =
            declaration &&
            [
              "TSInterfaceDeclaration",
              "TSTypeAliasDeclaration",
              "TSDeclareFunction",
            ].includes(declaration.type);
          const reExport =
            statement.type === "ExportNamedDeclaration" && !declaration;
          const typeImport =
            statement.type === "ImportDeclaration" &&
            (statement.importKind === "type" ||
              statement.specifiers.every(
                (specifier) => specifier.importKind === "type",
              )) &&
            statement.specifiers.length > 0;
          if (typeOnly || typeImport || (barrel && reExport)) {
            continue;
          }

          context.report({
            node: statement,
            message: `${file.basename} must contain only ${barrel ? "explicit re-exports and types" : "type declarations and type imports"}.`,
          });
        }
      },
    };
  },
};
