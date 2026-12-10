import { ruleMeta } from "../source-context.mjs";

export default {
  meta: ruleMeta(
    "Standalone helpers and components use arrows; class/object methods retain method syntax.",
  ),
  create: (context) => {
    const check = (node) => {
      if (
        ["MethodDefinition"].includes(node.parent.type) ||
        (node.parent.type === "Property" &&
          (node.parent.method || ["get", "set"].includes(node.parent.kind)))
      ) {
        return;
      }

      context.report({
        node,
        message:
          "Use an arrow function for standalone functions and callbacks.",
      });
    };
    return {
      FunctionDeclaration: check,
      FunctionExpression: check,
      TSDeclareFunction: check,
    };
  },
};
