import { importVisitors, ruleMeta, sourceContext } from "../source-context.mjs";

export default {
  meta: ruleMeta(
    "Frontend model units contain synchronous data transformations, not React, state or I/O.",
  ),
  create: (context) => {
    const file = sourceContext(context);
    if (
      file.workspace !== "client" ||
      !/(?:^|\/)model\//.test(file.source) ||
      file.test
    ) {
      return {};
    }

    const report = (node) =>
      context.report({
        node,
        message:
          "Frontend models must remain synchronous, framework-free data and pure logic.",
      });
    return {
      ...importVisitors((node, value) => {
        if (
          typeof value === "string" &&
          /^(?:react(?:-dom)?(?:\/|$)|zustand(?:\/|$)|@tanstack\/react-query|axios$|node:)|\/(?:api|store|ui)\//.test(
            value,
          )
        ) {
          report(node);
        }
      }),
      ClassDeclaration: report,
      ClassExpression: report,
      AwaitExpression: report,
      ArrowFunctionExpression: (node) => {
        if (node.async) {
          report(node);
        }
      },
      CallExpression: (node) => {
        if (
          node.callee.type === "Identifier" &&
          ["fetch", "setTimeout", "setInterval"].includes(node.callee.name)
        ) {
          report(node);
        }

        if (
          node.callee.type === "MemberExpression" &&
          ["localStorage", "sessionStorage"].includes(node.callee.object.name)
        ) {
          report(node);
        }

        if (
          node.callee.type === "Identifier" &&
          node.callee.name === "require" &&
          /^(react|zustand|node:)|\/(api|store|ui)\//.test(
            node.arguments[0]?.value ?? "",
          )
        ) {
          report(node);
        }
      },
    };
  },
};
