import { ruleMeta, sourceContext } from "../source-context.mjs";

const bindingCount = (node) => {
  if (!node) {
    return 0;
  }

  if (node.type === "Identifier") {
    return 1;
  }

  if (node.type === "RestElement") {
    return bindingCount(node.argument);
  }

  if (node.type === "AssignmentPattern") {
    return bindingCount(node.left);
  }

  if (node.type === "ArrayPattern") {
    return node.elements.reduce((sum, item) => sum + bindingCount(item), 0);
  }

  if (node.type === "ObjectPattern") {
    return node.properties.reduce(
      (sum, item) => sum + bindingCount(item.value ?? item.argument),
      0,
    );
  }

  return 0;
};

export default {
  meta: ruleMeta(
    "Keep one exported symbol per implementation unit, including type exports.",
  ),
  create: (context) => {
    const file = sourceContext(context);
    if (
      ["index.ts", "types.ts"].includes(file.basename) ||
      file.story ||
      file.basename.endsWith(".d.ts")
    ) {
      return {};
    }

    let count = 0;
    return {
      ExportDefaultDeclaration: (node) =>
        context.report({
          node,
          message: "Use a named export for the implementation unit.",
        }),
      ExportNamedDeclaration: (node) => {
        count +=
          node.declaration?.type === "VariableDeclaration"
            ? node.declaration.declarations.reduce(
                (sum, declaration) => sum + bindingCount(declaration.id),
                0,
              )
            : node.declaration
              ? 1
              : node.specifiers.length;
        if (count > 1) {
          context.report({
            node,
            message:
              "Export at most one symbol per implementation file; move contextual types to types.ts.",
          });
        }
      },
    };
  },
};
