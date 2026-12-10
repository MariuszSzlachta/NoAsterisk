import { ruleMeta, sourceContext } from "../source-context.mjs";

export default {
  meta: ruleMeta(
    "HTTP DTO units contain transport declarations; schemas and behavior are separate.",
  ),
  create: (context) => {
    const file = sourceContext(context);
    const dto =
      file.workspace === "server" &&
      (/\.dto\.ts$/.test(file.basename) ||
        (file.source.includes("/dto/") && file.basename === "types.ts"));
    if (!dto || file.test) {
      return {};
    }

    const report = (node) =>
      context.report({
        node,
        message:
          "Keep runtime validation and behavior outside DTO units; derive transport types from a separate schema if needed.",
      });
    return {
      CallExpression: report,
      NewExpression: report,
      ArrowFunctionExpression: report,
      FunctionDeclaration: report,
      FunctionExpression: report,
    };
  },
};
