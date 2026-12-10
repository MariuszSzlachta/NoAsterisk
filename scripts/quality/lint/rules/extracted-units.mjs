import { ruleMeta, sourceContext } from "../source-context.mjs";

export default {
  meta: ruleMeta(
    "Extract module helpers/constants and backend private helper methods into owned units.",
  ),
  create: (context) => {
    const file = sourceContext(context);
    if (
      (file.test && file.workspace === "client") ||
      file.story ||
      file.basename.endsWith(".d.ts")
    ) {
      return {};
    }

    return {
      Program: (node) => {
        const exported = new Set(
          node.body
            .filter((statement) => statement.type === "ExportNamedDeclaration")
            .flatMap((statement) =>
              statement.specifiers.map((specifier) => specifier.local.name),
            ),
        );
        for (const statement of node.body) {
          if (
            !["VariableDeclaration", "FunctionDeclaration"].includes(
              statement.type,
            )
          ) {
            continue;
          }

          const names =
            statement.type === "VariableDeclaration"
              ? statement.declarations.map((declaration) => declaration.id.name)
              : [statement.id?.name];
          if (names.every((name) => exported.has(name))) {
            continue;
          }

          context.report({
            node: statement,
            message:
              "Move file-private helpers and implementation constants to dedicated owned modules.",
          });
        }
      },
      MethodDefinition: (node) => {
        if (
          file.workspace !== "client" &&
          node.accessibility === "private" &&
          node.kind !== "constructor"
        ) {
          context.report({
            node,
            message:
              "Extract the private helper into a dedicated unit; keep constructor-injected dependencies on the class.",
          });
        }
      },
      PrivateIdentifier: (node) => {
        if (
          file.workspace !== "client" &&
          node.parent.type === "MethodDefinition"
        ) {
          context.report({
            node,
            message: "Extract private helper methods into dedicated units.",
          });
        }
      },
      PropertyDefinition: (node) => {
        if (
          file.workspace !== "client" &&
          (node.accessibility === "private" ||
            node.key.type === "PrivateIdentifier") &&
          ["ArrowFunctionExpression", "FunctionExpression"].includes(
            node.value?.type,
          )
        ) {
          context.report({
            node,
            message: "Extract private helper callbacks into dedicated units.",
          });
        }
      },
    };
  },
};
