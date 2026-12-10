const { test } = require("node:test");
const assert = require("node:assert/strict");
const { mkdtempSync, mkdirSync, rmSync, writeFileSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { spawnSync } = require("node:child_process");

const run = (files, options = [], clientFiles = {}) => {
  const directory = mkdtempSync(join(tmpdir(), "test-colocation-"));
  try {
    const clientRoot = join(directory, "client");
    for (const [name, content] of Object.entries(files)) {
      const filename = join(clientRoot, "src", name);
      mkdirSync(join(filename, ".."), { recursive: true });
      writeFileSync(filename, content);
    }
    for (const [name, content] of Object.entries(clientFiles)) {
      const filename = join(clientRoot, name);
      mkdirSync(join(filename, ".."), { recursive: true });
      writeFileSync(filename, content);
    }
    return spawnSync(
      process.execPath,
      [
        "scripts/quality/test-colocation-check.cjs",
        ...options,
        "--client-root",
        clientRoot,
        join(clientRoot, "src"),
      ],
      { encoding: "utf8" },
    );
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
};

test("accepts production files without arrow-function code", () => {
  const result = run({ "value.ts": "export const value = 42;\n" });
  assert.equal(result.status, 0);
  assert.match(result.stdout, /0 with executable logic, 0 missing/);
});

test("requires a colocated spec for arrow-function code", () => {
  const result = run({ "compute.ts": "export const compute = () => 42;\n" });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /compute\.ts:1: missing colocated spec/);
});

test("accepts exact and qualified colocated spec names", () => {
  for (const specName of ["compute.spec.ts", "compute.integration.spec.ts"]) {
    const result = run({
      "compute.ts": "export const compute = () => 42;\n",
      [specName]: "import { test } from 'node:test';\n",
    });
    assert.equal(result.status, 0, result.stderr);
  }
});

test("does not accept an unrelated colocated spec", () => {
  const result = run({
    "compute.ts": "export const compute = () => 42;\n",
    "other.spec.ts": "import { test } from 'node:test';\n",
  });
  assert.equal(result.status, 1);
});

test("ignores tests, stories and function type declarations", () => {
  const result = run({
    "component.stories.tsx": "export const Story = () => null;\n",
    "component.spec.tsx": "const render = () => null;\n",
    "types.ts": "export type Handler = () => void;\n",
  });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /0 with executable logic, 0 missing/);
});

test("checks index files when they contain implementation", () => {
  const result = run({ "index.ts": "export const load = () => 42;\n" });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /index\.ts:1: missing colocated spec/);
});

test("detects nested and inline arrow functions", () => {
  const result = run({
    "options.ts": "export const values = [1].map((value) => value + 1);\n",
  });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /options\.ts:1: missing colocated spec/);
});

test("summary mode reports the count without printing every violation", () => {
  const result = run({ "compute.ts": "export const compute = () => 42;\n" }, [
    "--summary",
  ]);
  assert.equal(result.status, 1);
  assert.equal(result.stderr, "");
  assert.match(result.stdout, /1 missing colocated spec/);
});

test("requires specs for class behavior, runtime schemas and computed constants", () => {
  for (const content of [
    "export class Item { constructor(value: number) { if (value < 0) throw new Error(); } }",
    "export class Handler { execute(): number { return 1; } }",
    "export const schema = z.object({ name: z.string() });",
    "export const value = compute();",
  ]) {
    const result = run({ "implementation.ts": content });
    assert.equal(result.status, 1, result.stdout);
    assert.match(result.stderr, /missing colocated spec for executable logic/);
  }
});

test("does not require artificial specs for tokens and passive DTOs", () => {
  const result = run({
    "token.ts": 'export const TOKEN = Symbol("port");',
    "types.ts": "export interface Item { name: string }",
    "item.dto.ts": "export class ItemDto { name: string; }",
  });
  assert.equal(result.status, 0, result.stderr);
});

test("does not require specs for no-op components, frozen data or render pass-throughs", () => {
  const result = run({
    "RestoreOnLoginGuard.tsx":
      "export const RestoreOnLoginGuard = (): React.JSX.Element | null => null;",
    "constants.ts":
      "export const recoveryBackupFile = Object.freeze({ filename: productIdentity.recoveryFilename, mimeType: 'text/plain;charset=utf-8' });",
    "render.tsx":
      "export const renderRecoveryBackupUpgrade = (model: Model): React.JSX.Element => <RecoveryBackupUpgradeReady model={model} />;",
  });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /0 with executable logic, 0 missing/);
});

test("accepts page logic covered by its explicitly mapped Playwright spec", () => {
  const result = run(
    {
      "pages/TransactionsPage/TransactionsPage.tsx":
        'export const TransactionsPage = () => <div>{empty ? "Empty" : "Rows"}</div>;',
    },
    [],
    {
      "e2e/transactions/transactions-page.spec.ts":
        "test('covers the page flow', async ({ page }) => { await page.goto('/transactions'); });",
    },
  );
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /1 with executable logic, 0 missing/);
});

test("still requires page specs when the mapped Playwright file is missing", () => {
  const result = run({
    "pages/TransactionsPage/TransactionsPage.tsx":
      'export const TransactionsPage = () => <div>{empty ? "Empty" : "Rows"}</div>;',
  });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /TransactionsPage\.tsx:1: missing colocated spec/);
});

test("does not require a trivial render test for a JSX component that only forwards props", () => {
  const result = run({
    "Label.tsx":
      "export const Label = ({ children }: Props): React.JSX.Element => (<span>{children}</span>);",
  });
  assert.equal(result.status, 0, result.stderr);
});

test("still requires behavioral specs for JSX branches, event callbacks and hook orchestration", () => {
  for (const source of [
    'export const Label = ({ ready }: Props) => <span>{ready ? "Ready" : "Pending"}</span>;',
    "export const Button = () => <button onClick={() => save()}>Save</button>;",
    "export const Panel = () => { const data = useData(); return <span>{data}</span>; };",
  ]) {
    const result = run({ "Component.tsx": source });
    assert.equal(result.status, 1, result.stdout);
  }
});
