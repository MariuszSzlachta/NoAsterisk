import { ruleMeta, sourceContext } from "../source-context.mjs";

const typeName = (node) =>
  node?.type === "Identifier"
    ? node.name
    : node?.type === "TSQualifiedName"
      ? `${typeName(node.left)}.${typeName(node.right)}`
      : "";
const isElement = (node) =>
  node?.type === "TSTypeReference" &&
  ["React.JSX.Element", "JSX.Element"].includes(typeName(node.typeName));

export default {
  meta: ruleMeta(
    "Named arrow React components declare their rendered element contract.",
  ),
  create: (context) => {
    const file = sourceContext(context);
    if (
      file.workspace !== "client" ||
      !file.basename.endsWith(".tsx") ||
      file.test ||
      file.story
    ) {
      return {};
    }

    return {
      VariableDeclarator: (node) => {
        if (
          node.id.type !== "Identifier" ||
          !/^[A-Z]/.test(node.id.name) ||
          node.init?.type !== "ArrowFunctionExpression"
        ) {
          return;
        }

        const type = node.init.returnType?.typeAnnotation;
        const nullableElement =
          type?.type === "TSUnionType" &&
          type.types.some(isElement) &&
          type.types.every(
            (part) =>
              isElement(part) ||
              ["TSNullKeyword", "TSUndefinedKeyword"].includes(part.type),
          );
        if (!isElement(type) && !nullableElement) {
          context.report({
            node,
            message:
              "Declare the component return type as React.JSX.Element (with null/undefined only when its rendering contract requires it).",
          });
        }
      },
    };
  },
};
