import { ruleMeta } from "../source-context.mjs";

const isCatchBinding = (node) =>
  node.parent?.type === "TSTypeAnnotation" &&
  node.parent.parent?.type === "Identifier" &&
  node.parent.parent.parent?.type === "CatchClause";

const isTypedFunctionInput = (node) => {
  const annotation = node.parent;
  const parameter = annotation?.parent;
  const callable = parameter?.parent;
  if (
    annotation?.type !== "TSTypeAnnotation" ||
    parameter?.type !== "Identifier" ||
    ![
      "FunctionDeclaration",
      "FunctionExpression",
      "ArrowFunctionExpression",
      "TSFunctionType",
    ].includes(callable?.type)
  ) {
    return false;
  }

  const containsUnknown = (current) => {
    if (!current || typeof current !== "object") {
      return false;
    }

    if (current.type === "TSUnknownKeyword") {
      return true;
    }

    return Object.entries(current).some(([key, value]) => {
      if (key === "parent") {
        return false;
      }

      return Array.isArray(value)
        ? value.some(containsUnknown)
        : containsUnknown(value);
    });
  };

  return (
    callable.returnType !== undefined && !containsUnknown(callable.returnType)
  );
};

const isPromiseRejectionInput = (node) => {
  const parameter = node.parent?.parent;
  const callback = parameter?.parent;
  const call = callback?.parent;
  return (
    node.parent?.type === "TSTypeAnnotation" &&
    parameter?.type === "Identifier" &&
    (callback?.type === "ArrowFunctionExpression" ||
      callback?.type === "FunctionExpression") &&
    call?.type === "CallExpression" &&
    call.callee.type === "MemberExpression" &&
    call.callee.property.type === "Identifier" &&
    call.callee.property.name === "catch" &&
    call.arguments.includes(callback)
  );
};

const isTypeGuardInput = (node) => {
  const parameter = node.parent?.parent;
  const functionType = parameter?.parent;
  const predicate = functionType?.returnType?.typeAnnotation;
  return (
    node.parent?.type === "TSTypeAnnotation" &&
    parameter?.type === "Identifier" &&
    functionType?.type === "TSFunctionType" &&
    predicate?.type === "TSTypePredicate" &&
    predicate.parameterName?.name === parameter.name
  );
};

const isUntrustedDictionaryValue = (node) => {
  const typeArguments = node.parent?.parent;
  if (
    node.parent?.type !== "TSTypeParameterInstantiation" ||
    typeArguments?.type !== "TSTypeReference" ||
    typeArguments.typeName?.type !== "Identifier" ||
    typeArguments.typeName.name !== "Record" ||
    typeArguments.typeArguments?.params[1] !== node
  ) {
    return false;
  }

  for (let parent = typeArguments.parent; parent; parent = parent.parent) {
    if (parent.type === "TSTypePredicate") {
      return true;
    }
  }
  return false;
};

const isMessagePayload = (node) => {
  const typeArguments = node.parent?.parent;
  return (
    node.parent?.type === "TSTypeParameterInstantiation" &&
    typeArguments?.type === "TSTypeReference" &&
    typeArguments.typeName?.type === "Identifier" &&
    typeArguments.typeName.name === "MessageEvent" &&
    typeArguments.typeArguments?.params[0] === node
  );
};

const isGuardedLocalBoundary = (node, context) => {
  const annotation = node.parent;
  const identifier = annotation?.parent;
  const declaration = identifier?.parent;
  if (
    annotation?.type !== "TSTypeAnnotation" ||
    identifier?.type !== "Identifier" ||
    declaration?.type !== "VariableDeclarator" ||
    declaration.id !== identifier
  ) {
    return false;
  }

  const scope = context.sourceCode.getScope(identifier);
  for (let current = scope; current; current = current.upper) {
    const variable = current.variables.find(
      (candidate) => candidate.name === identifier.name,
    );
    if (!variable) {
      continue;
    }

    return variable.references.some((reference) => {
      const call = reference.identifier.parent;
      if (
        call?.type !== "CallExpression" ||
        call.arguments[0] !== reference.identifier ||
        call.callee.type !== "Identifier" ||
        call.callee.name !== "isRecord"
      ) {
        return false;
      }

      const guardScope = context.sourceCode.getScope(call.callee);
      for (
        let currentGuard = guardScope;
        currentGuard;
        currentGuard = currentGuard.upper
      ) {
        const guard = currentGuard.variables.find(
          (candidate) => candidate.name === call.callee.name,
        );
        if (guard) {
          return guard.defs.some(
            (definition) =>
              definition.type === "ImportBinding" &&
              definition.node.parent?.source?.value === "#shared/lib/is-record",
          );
        }
      }
      return false;
    });
  }
  return false;
};

export default {
  meta: ruleMeta(
    "Review unknown output contracts while preserving arbitrary input boundaries.",
  ),
  create: (context) => ({
    TSUnknownKeyword: (node) => {
      if (
        isCatchBinding(node) ||
        isTypedFunctionInput(node) ||
        isPromiseRejectionInput(node) ||
        isTypeGuardInput(node) ||
        isUntrustedDictionaryValue(node) ||
        isMessagePayload(node) ||
        isGuardedLocalBoundary(node, context)
      ) {
        return;
      }

      context.report({
        node,
        message:
          "Review unknown: can this be a specific interface, discriminated union, schema-derived type or meaningful generic? Narrow the contract when possible. Keep unknown only at a genuinely untrusted boundary with validation and recorded reasoning; do not replace it with any, a cast or a cosmetic alias.",
      });
    },
  }),
};
