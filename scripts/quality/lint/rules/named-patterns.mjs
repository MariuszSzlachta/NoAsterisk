import { ruleMeta, sourceContext } from "../source-context.mjs";

export default {
  meta: ruleMeta(
    "Regular expressions and regex factories belong in named .pattern.ts units.",
  ),
  create: (context) => {
    const file = sourceContext(context);
    if (file.basename.endsWith(".pattern.ts")) {
      return {};
    }

    const report = (node) =>
      context.report({
        node,
        message:
          "Move regular expressions and regex factories to a named *.pattern.ts unit.",
      });
    return {
      Literal: (node) => {
        if (node.regex) {
          report(node);
        }
      },
      NewExpression: (node) => {
        if (
          node.callee.type === "Identifier" &&
          node.callee.name === "RegExp"
        ) {
          report(node);
        }
      },
      CallExpression: (node) => {
        if (
          node.callee.type === "Identifier" &&
          node.callee.name === "RegExp"
        ) {
          report(node);
        }
      },
    };
  },
};
