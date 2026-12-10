import { ruleMeta, sourceContext } from "../source-context.mjs";

export default {
  meta: ruleMeta(
    "Use theme tokens and computed-only inline styles in React UI.",
  ),
  create: (context) => {
    if (sourceContext(context).workspace !== "client") {
      return {};
    }

    return {
      JSXAttribute: (node) => {
        if (node.name.name === "className") {
          const text = context.sourceCode.getText(node.value);
          if (
            /#[\da-fA-F]{3,8}\b|\bdark:|(?:^|[\s'"`])(?:[mp][trblxy]?|gap|space-[xy])-\[/.test(
              text,
            )
          ) {
            context.report({
              node,
              message:
                "Use theme color and spacing tokens instead of hardcoded hex, dark overrides or arbitrary spacing.",
            });
          }
        }

        if (
          node.name.name !== "style" ||
          node.value?.expression?.type !== "ObjectExpression"
        ) {
          return;
        }

        for (const property of node.value.expression.properties) {
          if (
            property.value?.type === "Literal" ||
            (property.value?.type === "TemplateLiteral" &&
              property.value.expressions.length === 0)
          ) {
            context.report({
              node: property,
              message:
                "Use Tailwind tokens for static styles. Inline styles are reserved for computed values and reviewed AG Grid requirements.",
            });
          }
        }
      },
    };
  },
};
