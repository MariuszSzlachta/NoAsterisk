import { ruleMeta } from "../source-context.mjs";

export default {
  meta: ruleMeta(
    "Initialize values instead of using definite-assignment assertions.",
  ),
  create: (context) => {
    const check = (node) => {
      if (node.definite) {
        context.report({
          node,
          message: "Definite-assignment assertions are forbidden.",
        });
      }
    };
    return { PropertyDefinition: check, VariableDeclarator: check };
  },
};
