const fs = require("node:fs");
const path = require("node:path");
const ts = require(
  require.resolve("typescript", { paths: [path.resolve("server")] }),
);

const arguments = process.argv.slice(2);
const summaryOnly = arguments.includes("--summary");
const clientRootIndex = arguments.indexOf("--client-root");
const clientRoot = path.resolve(
  clientRootIndex >= 0 ? arguments[clientRootIndex + 1] : "client",
);
const requestedRoots = arguments.filter(
  (argument, index) =>
    argument !== "--summary" &&
    argument !== "--client-root" &&
    !(clientRootIndex >= 0 && index === clientRootIndex + 1),
);
const roots = requestedRoots.length > 0 ? requestedRoots : ["client/src"];
const ignoredDirectories = new Set([
  "__tests__",
  "build",
  "coverage",
  "dist",
  "generated",
  "node_modules",
]);

const isProductionSource = (filename) => {
  const basename = path.basename(filename);
  return (
    /\.tsx?$/.test(basename) &&
    !/\.d\.ts$/.test(basename) &&
    !/\.(spec|test|stories)\.tsx?$/.test(basename) &&
    basename !== "test-setup.ts"
  );
};

const mappedPlaywrightSpecs = {
  "src/main.tsx": ["e2e-pwa/pwa.spec.ts"],
  "src/pages/AdminPage/AdminPage.tsx": ["e2e/admin/admin-panel.spec.ts"],
  "src/pages/AnalyticsPage/AnalyticsPage.tsx": [
    "e2e/analytics/analytics-page.spec.ts",
  ],
  "src/pages/BudgetsPage/BudgetsPage.tsx": [
    "e2e/budgets/budget-crud.spec.ts",
  ],
  "src/pages/TransactionsPage/TransactionsPage.tsx": [
    "e2e/transactions/transactions-page.spec.ts",
  ],
};

const hasMappedPlaywrightSpec = (filename) => {
  const relativePath = path
    .relative(clientRoot, filename)
    .split(path.sep)
    .join("/");
  const mappedSpecs = mappedPlaywrightSpecs[relativePath];
  return (
    mappedSpecs !== undefined &&
    mappedSpecs.some((spec) => fs.existsSync(path.join(clientRoot, spec)))
  );
};

const containsLogic = (filename) => {
  const source = ts.createSourceFile(
    filename,
    fs.readFileSync(filename, "utf8"),
    ts.ScriptTarget.Latest,
    true,
    filename.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  const isRenderOnlyComponent = (node) => {
    if (
      !filename.endsWith(".tsx") ||
      !ts.isArrowFunction(node) ||
      node.modifiers?.some(
        (modifier) => modifier.kind === ts.SyntaxKind.AsyncKeyword,
      ) ||
      !ts.isVariableDeclaration(node.parent) ||
      !ts.isIdentifier(node.parent.name)
    ) {
      return false;
    }

    let body = node.body;
    if (ts.isBlock(body)) {
      if (
        body.statements.length !== 1 ||
        !ts.isReturnStatement(body.statements[0]) ||
        !body.statements[0].expression
      ) {
        return false;
      }

      body = body.statements[0].expression;
    }

    while (ts.isParenthesizedExpression(body)) {
      body = body.expression;
    }
    if (body.kind === ts.SyntaxKind.NullKeyword) {
      return true;
    }
    if (
      !ts.isJsxElement(body) &&
      !ts.isJsxSelfClosingElement(body) &&
      !ts.isJsxFragment(body)
    ) {
      return false;
    }

    let behavior = false;
    const inspect = (child) => {
      if (
        ts.isCallExpression(child) ||
        ts.isNewExpression(child) ||
        ts.isConditionalExpression(child) ||
        ts.isBinaryExpression(child) ||
        ts.isArrowFunction(child) ||
        ts.isAwaitExpression(child) ||
        ts.isPrefixUnaryExpression(child) ||
        ts.isPostfixUnaryExpression(child) ||
        ts.isTypeOfExpression(child) ||
        ts.isTemplateExpression(child)
      ) {
        behavior = true;
      }

      ts.forEachChild(child, inspect);
    };
    inspect(body);
    return !behavior;
  };
  let logicNode;
  const visit = (node) => {
    if (logicNode !== undefined) {
      return;
    }

    const symbolConstant =
      ts.isCallExpression(node) &&
      (node.expression.getText(source) === "Symbol" ||
        node.expression.getText(source) === "Symbol.for");
  const frozenDataConstant =
    ts.isCallExpression(node) &&
    node.expression.getText(source) === "Object.freeze" &&
    node.arguments.length === 1 &&
    ts.isObjectLiteralExpression(node.arguments[0]) &&
    node.arguments[0].properties.every((property) => {
      if (!ts.isPropertyAssignment(property)) {
        return false;
      }

      const isPassiveValue = (value) =>
        ts.isStringLiteral(value) ||
        ts.isNumericLiteral(value) ||
        value.kind === ts.SyntaxKind.TrueKeyword ||
        value.kind === ts.SyntaxKind.FalseKeyword ||
        value.kind === ts.SyntaxKind.NullKeyword ||
        (ts.isIdentifier(value) || ts.isPropertyAccessExpression(value)) &&
          !value.getText(source).includes("(");
      return isPassiveValue(property.initializer);
    });
    const executable =
      (ts.isArrowFunction(node) && !isRenderOnlyComponent(node)) ||
      ts.isFunctionExpression(node) ||
      (ts.isFunctionDeclaration(node) && node.body !== undefined) ||
      ((ts.isMethodDeclaration(node) ||
        ts.isConstructorDeclaration(node) ||
        ts.isGetAccessorDeclaration(node) ||
        ts.isSetAccessorDeclaration(node)) &&
        node.body !== undefined &&
        node.body.statements.length > 0) ||
      (ts.isCallExpression(node) && !symbolConstant && !frozenDataConstant) ||
      ts.isNewExpression(node);
    if (executable) {
      logicNode = node;
      return;
    }

    ts.forEachChild(node, visit);
  };
  visit(source);
  if (logicNode === undefined) {
    return undefined;
  }

  const location = source.getLineAndCharacterOfPosition(
    logicNode.getStart(source),
  );
  return location.line + 1;
};

const hasColocatedSpec = (filename) => {
  const directory = path.dirname(filename);
  const extension = path.extname(filename);
  const basename = path.basename(filename, extension);
  return fs.readdirSync(directory, { withFileTypes: true }).some((entry) => {
    if (!entry.isFile()) {
      return false;
    }

    return new RegExp(
      `^${basename.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?:\\.[^.]+)*\\.spec\\.tsx?$`,
    ).test(entry.name);
  });
};

const candidates = [];
const walk = (target) => {
  if (!fs.existsSync(target)) {
    return;
  }

  const stat = fs.statSync(target);
  if (stat.isFile()) {
    if (isProductionSource(target)) {
      candidates.push(target);
    }

    return;
  }

  for (const entry of fs.readdirSync(target, { withFileTypes: true })) {
    if (entry.isDirectory() && ignoredDirectories.has(entry.name)) {
      continue;
    }

    walk(path.join(target, entry.name));
  }
};

for (const root of roots) {
  walk(root);
}

const violations = [];
let logicFiles = 0;
for (const filename of candidates.sort()) {
  const line = containsLogic(filename);
  if (line === undefined) {
    continue;
  }

  logicFiles += 1;
  if (hasMappedPlaywrightSpec(filename)) {
    continue;
  }

  if (!hasColocatedSpec(filename)) {
    violations.push(
      `${filename}:${line}: missing colocated spec for executable logic`,
    );
  }
}

if (!summaryOnly) {
  for (const violation of violations) {
    console.error(violation);
  }
}

console.log(
  `Test colocation check: ${candidates.length} production file(s), ${logicFiles} with executable logic, ${violations.length} missing colocated spec(s).`,
);
process.exitCode = violations.length === 0 ? 0 : 1;
