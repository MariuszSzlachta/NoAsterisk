import { ruleMeta } from "../source-context.mjs";

export default {
  meta: ruleMeta(
    "Close the const-assertion exception in the native consistent-type-assertions rule.",
  ),
  create: (context) => {
    const report = (node) => {
      if (
        node.typeAnnotation?.type === "TSTypeReference" &&
        node.typeAnnotation.typeName?.name === "const"
      ) {
        context.report({
          node,
          message:
            "Const assertions are forbidden; use a typed declaration or satisfies.",
        });
      }
    };
    return { TSAsExpression: report, TSTypeAssertion: report };
  },
};
