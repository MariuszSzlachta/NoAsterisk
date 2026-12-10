import { ruleMeta } from "../source-context.mjs";

export default {
  meta: ruleMeta("Keep TypeScript and lint checks active, including in tests."),
  create: (context) => ({
    Program: () => {
      for (const comment of context.sourceCode.getAllComments()) {
        if (
          /@ts-(?:ignore|expect-error|nocheck)\b|(?:eslint|oxlint)-disable\b/.test(
            comment.value,
          )
        ) {
          context.report({
            loc: comment.loc,
            message:
              "Suppression directives are forbidden. Fix the issue or document a scoped architecture decision.",
          });
        }
      }
    },
  }),
};
