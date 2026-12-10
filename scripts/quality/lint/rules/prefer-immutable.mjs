import { ruleMeta } from "../source-context.mjs";

const rootOfMember = (node) =>
  node?.type === "MemberExpression" ? rootOfMember(node.object) : node;
const insideReadonly = (node) => {
  if (
    node.parent?.type === "TSTypeOperator" &&
    node.parent.operator === "readonly"
  ) {
    return true;
  }

  const parent =
    node.parent?.type === "TSTypeParameterInstantiation"
      ? node.parent.parent
      : undefined;
  return (
    parent?.type === "TSTypeReference" && parent.typeName.name === "Readonly"
  );
};
const nearestFunctionScope = (scope) => {
  let current = scope;
  while (
    current &&
    current.type !== "function" &&
    current.type !== "function-expression-name"
  ) {
    current = current.upper;
  }
  return current;
};

export default {
  meta: ruleMeta(
    "Prefer immutable bindings, readonly contracts and copy-based transformations; review required effects.",
  ),
  create: (context) => {
    const produceNames = new Set();
    const isImmerBinding = (call) => {
      for (
        let scope = context.sourceCode.getScope(call);
        scope;
        scope = scope.upper
      ) {
        const variable = scope.variables.find(
          (item) => item.name === call.callee.name,
        );
        if (variable) {
          return variable.defs.some(
            (definition) =>
              definition.type === "ImportBinding" &&
              definition.node.parent?.source?.value === "immer",
          );
        }
      }
      return false;
    };
    const findVariable = (identifier) => {
      for (
        let scope = context.sourceCode.getScope(identifier);
        scope;
        scope = scope.upper
      ) {
        const variable = scope.variables.find(
          (item) => item.name === identifier.name,
        );
        if (variable) {
          return variable;
        }
      }
      return undefined;
    };
    const isImportedBinding = (identifier, source, importedName) => {
      const variable = findVariable(identifier);
      return (
        variable?.defs.some(
          (definition) =>
            definition.type === "ImportBinding" &&
            definition.node.parent?.source?.value === source &&
            (importedName === undefined ||
              definition.node.imported?.name === importedName),
        ) ?? false
      );
    };
    const isReactRef = (identifier, visited = new Set()) => {
      if (visited.has(identifier.name)) {
        return false;
      }

      visited.add(identifier.name);
      const variable = findVariable(identifier);
      return (
        variable?.defs.some((definition) => {
          if (definition.type !== "Variable") {
            return false;
          }

          const initializer = definition.node.init;
          if (initializer?.type === "CallExpression") {
            return (
              initializer.callee.type === "Identifier" &&
              isImportedBinding(initializer.callee, "react", "useRef")
            );
          }

          return (
            initializer?.type === "MemberExpression" &&
            !initializer.computed &&
            initializer.property.name === "current" &&
            initializer.object.type === "Identifier" &&
            isReactRef(initializer.object, visited)
          );
        }) ?? false
      );
    };
    const isRefCurrentAlias = (identifier, visited = new Set()) => {
      if (visited.has(identifier.name)) {
        return false;
      }

      visited.add(identifier.name);
      const variable = findVariable(identifier);
      return (
        variable?.defs.some((definition) => {
          if (definition.type !== "Variable") {
            return false;
          }

          const initializer = definition.node.init;
          if (
            initializer?.type === "MemberExpression" &&
            !initializer.computed &&
            initializer.property.name === "current" &&
            initializer.object.type === "Identifier"
          ) {
            return isReactRef(initializer.object);
          }

          return (
            initializer?.type === "Identifier" &&
            isRefCurrentAlias(initializer, visited)
          );
        }) ?? false
      );
    };
    const isReactRefMutation = (target) => {
      if (target?.type !== "MemberExpression") {
        return false;
      }

      const properties = [];
      for (
        let current = target;
        current.type === "MemberExpression";
        current = current.object
      ) {
        properties.push(
          current.computed ? current.property.value : current.property.name,
        );
      }
      const root = rootOfMember(target);
      return (
        root?.type === "Identifier" &&
        ((properties.includes("current") && isReactRef(root)) ||
          isRefCurrentAlias(root))
      );
    };
    const isDomElementMutation = (target) => {
      if (
        target?.type !== "MemberExpression" ||
        target.object.type !== "Identifier"
      ) {
        return false;
      }

      const variable = findVariable(target.object);
      const isCreatedElement =
        variable?.defs.some((definition) => {
          if (definition.type !== "Variable") {
            return false;
          }

          const initializer = definition.node.init;
          return (
            initializer?.type === "CallExpression" &&
            initializer.callee.type === "MemberExpression" &&
            initializer.callee.object.type === "Identifier" &&
            initializer.callee.object.name === "document" &&
            initializer.callee.property.name === "createElement"
          );
        }) ?? false;
      return (
        !variable?.references.some(
          (reference) => reference.isWrite() && !reference.init,
        ) && isCreatedElement
      );
    };
    const isCapturedMutableBinding = (declaration) => {
      const variables = context.sourceCode.getDeclaredVariables(declaration);
      return (
        variables.length > 0 &&
        variables.every((variable) => {
          const declarationFunction = nearestFunctionScope(variable.scope);
          const capturedReferences = variable.references.filter(
            (reference) =>
              nearestFunctionScope(reference.from) !== declarationFunction,
          );
          return (
            capturedReferences.some(
              (reference) => reference.isWrite() && !reference.init,
            ) &&
            capturedReferences.some(
              (reference) => reference.isRead() && !reference.isWrite(),
            )
          );
        })
      );
    };
    const isLoopBinding = (declaration) =>
      declaration.parent?.type === "ForStatement" &&
      declaration.parent.init === declaration;
    const isZeroizedSecretBinding = (variable) => {
      const declaration = variable.defs.find(
        (definition) => definition.type === "Variable",
      )?.node;
      const annotation = declaration?.id?.typeAnnotation?.typeAnnotation;
      const isByteBuffer = (node) => {
        if (!node || typeof node !== "object") {
          return false;
        }

        if (
          node.type === "TSTypeReference" &&
          node.typeName.type === "Identifier" &&
          node.typeName.name === "Uint8Array"
        ) {
          return true;
        }

        return Object.entries(node).some(([key, value]) => {
          if (key === "parent") {
            return false;
          }

          return Array.isArray(value)
            ? value.some(isByteBuffer)
            : isByteBuffer(value);
        });
      };
      if (!isByteBuffer(annotation)) {
        return false;
      }

      return variable.references.some((reference) => {
        const member = reference.identifier.parent;
        if (
          member?.type !== "MemberExpression" ||
          member.object !== reference.identifier ||
          member.property.type !== "Identifier" ||
          member.property.name !== "fill"
        ) {
          return false;
        }

        const call = member.parent;
        if (
          call?.type !== "CallExpression" ||
          call.callee !== member ||
          call.arguments.length !== 1 ||
          call.arguments[0].type !== "Literal" ||
          call.arguments[0].value !== 0
        ) {
          return false;
        }

        for (let current = call; current; current = current.parent) {
          if (
            current.type === "ArrowFunctionExpression" ||
            current.type === "FunctionExpression"
          ) {
            return false;
          }

          if (
            current.parent?.type === "TryStatement" &&
            current.parent.finalizer === current
          ) {
            return true;
          }
        }
        return false;
      });
    };
    const isDraftWrite = (node, target) => {
      const root = rootOfMember(target);
      if (root?.type !== "Identifier") {
        return false;
      }

      for (let parent = node.parent; parent; parent = parent.parent) {
        if (parent.type !== "ArrowFunctionExpression") {
          continue;
        }

        const call = parent.parent;
        if (
          call?.type === "CallExpression" &&
          call.callee.type === "Identifier" &&
          produceNames.has(call.callee.name) &&
          isImmerBinding(call) &&
          call.arguments.includes(parent) &&
          parent.params[0]?.type === "Identifier" &&
          parent.params[0].name === root.name
        ) {
          return true;
        }
      }
      return false;
    };
    const isConstructorInitialization = (node, target) => {
      if (
        target?.type !== "MemberExpression" ||
        target.object.type !== "ThisExpression"
      ) {
        return false;
      }

      for (let parent = node.parent; parent; parent = parent.parent) {
        if (parent.type === "MethodDefinition") {
          return parent.kind === "constructor";
        }

        if (
          parent.type === "ArrowFunctionExpression" ||
          parent.type === "FunctionExpression"
        ) {
          if (
            parent.type === "FunctionExpression" &&
            parent.parent?.type === "MethodDefinition"
          ) {
            continue;
          }

          const promiseExecutor =
            parent.parent?.type === "NewExpression" &&
            parent.parent.callee.type === "Identifier" &&
            parent.parent.callee.name === "Promise" &&
            parent.parent.arguments.includes(parent);
          if (!promiseExecutor) {
            return false;
          }
        }
      }
      return false;
    };
    const report = (node, message) =>
      context.report({
        node,
        message: `${message} Prefer an immutable value or transformation. Required I/O, secret zeroization and state boundaries need explicit reasoning; do not change effect order or copy secrets automatically.`,
      });
    const memberWrite = (node, target) => {
      if (
        target?.type === "MemberExpression" &&
        !isDraftWrite(node, target) &&
        !isReactRefMutation(target) &&
        !isDomElementMutation(target) &&
        !isConstructorInitialization(node, target)
      ) {
        report(node, "Review mutation of an existing object or collection.");
      }
    };
    return {
      ImportDeclaration: (node) => {
        if (node.source.value !== "immer") {
          return;
        }

        for (const specifier of node.specifiers) {
          if (
            specifier.type === "ImportSpecifier" &&
            ["produce", "produceWithPatches"].includes(specifier.imported.name)
          ) {
            produceNames.add(specifier.local.name);
          }
        }
      },
      VariableDeclaration: (node) => {
        if (
          node.kind === "let" &&
          !isLoopBinding(node) &&
          !isCapturedMutableBinding(node) &&
          !context.sourceCode
            .getDeclaredVariables(node)
            .every(isZeroizedSecretBinding)
        ) {
          report(
            node,
            "Review a mutable let binding; prefer const and an expression instead of reassignment.",
          );
        }
      },
      TSArrayType: (node) => {
        if (!insideReadonly(node)) {
          report(
            node,
            "Use readonly T[] or ReadonlyArray<T> for a read-only collection contract.",
          );
        }
      },
      TSTypeReference: (node) => {
        if (node.typeName.name === "Array" && !insideReadonly(node)) {
          report(
            node,
            "Prefer ReadonlyArray<T> to a mutable Array<T> contract.",
          );
        }
      },
      TSPropertySignature: (node) => {
        if (!node.readonly && !insideReadonly(node.parent)) {
          report(node, "Prefer a readonly property in a data contract.");
        }
      },
      AssignmentExpression: (node) => memberWrite(node, node.left),
      UpdateExpression: (node) => {
        if (node.argument.type === "MemberExpression") {
          memberWrite(node, node.argument);
        }
      },
      UnaryExpression: (node) => {
        if (node.operator === "delete") {
          memberWrite(node, node.argument);
        }
      },
      CallExpression: (node) => {
        const callee = node.callee;
        if (
          callee.type === "MemberExpression" &&
          !callee.computed &&
          ["push", "pop", "shift", "unshift", "splice", "copyWithin"].includes(
            callee.property.name,
          ) &&
          !isDraftWrite(node, callee.object)
        ) {
          report(
            node,
            `Review the mutating ${callee.property.name}() operation.`,
          );
        }
      },
    };
  },
};
