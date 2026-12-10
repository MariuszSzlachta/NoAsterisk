const { test } = require("node:test");
const assert = require("node:assert/strict");
const {
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  rmSync,
  readFileSync,
  cpSync,
} = require("node:fs");
const { tmpdir } = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { createRequire } = require("node:module");
const clientRequire = createRequire(path.resolve("client/package.json"));
const { RuleTester } = clientRequire("eslint");
const { parser } = clientRequire("typescript-eslint");

const filename = (source = "client/src/features/demo/model/parse/parse.ts") =>
  path.join("/tmp/budget-lint-fixture", source);
const invalid = (code, errors = 1, source) => ({
  code,
  filename: filename(source),
  errors,
});
const valid = (code, source) => ({ code, filename: filename(source) });

test("custom rules reject violations and preserve supported syntax", async () => {
  const { default: plugin } = await import("../lint/plugin.mjs");
  const tester = new RuleTester({
    languageOptions: {
      parser,
      ecmaVersion: "latest",
      sourceType: "module",
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  });
  const cases = {
    "no-const-assertions": {
      valid: [
        'export const status: "ready" = "ready";',
        "export const status = { ready: true } satisfies Record<string, boolean>;",
      ],
      invalid: [
        invalid('export const status = "ready" as const;'),
        invalid('export const statuses = <const>["ready"];'),
      ],
    },
    "no-suppressions": {
      valid: [
        'const description = "eslint-disable @ts-ignore oxlint-disable";',
      ],
      invalid: [
        invalid("// oxlint-disable\nexport const value = 1;"),
        invalid(
          "/* Avoid eslint-disable directives. */\nexport const value = 1;",
        ),
        invalid("// @ts-expect-error reason\nexport const value = 1;"),
      ],
    },
    "no-definite-assignment": {
      valid: ['class Item { value = "ready"; }', "let value: string;"],
      invalid: [
        invalid("class Item { value!: string; }"),
        invalid("let value!: string;"),
      ],
    },
    "explicit-barrels": {
      valid: [
        valid(
          'export { parse } from "./parse"; export type { Result } from "./types";',
          "server/src/privacy/domain/parse/index.ts",
        ),
        valid(
          'import { setupAuthenticatedUser } from "../helpers/auth";',
          "client/e2e/transactions/transactions-page.spec.ts",
        ),
        valid(
          'import type { Result } from "#model/result"; export interface Input { result: Result }',
          "client/src/features/demo/model/types.ts",
        ),
        valid('import "./index.css";'),
      ],
      invalid: [
        invalid('import { parse } from "./parse";'),
        invalid(
          'export { parse } from "../parse";',
          1,
          "server/src/privacy/domain/parse/index.ts",
        ),
        invalid('export * from "#model/result";'),
        invalid(
          "export const value = 1;",
          1,
          "client/src/features/demo/model/types.ts",
        ),
        invalid(
          "export const value = 1;",
          1,
          "server/src/privacy/domain/index.ts",
        ),
      ],
    },
    "single-export": {
      valid: [
        valid("export interface Result { value: string }"),
        valid(
          "export const first = 1; export const second = 2;",
          "client/src/shared/ui/Button/Button.stories.tsx",
        ),
        valid(
          "export interface Input {} export interface Output {}",
          "client/src/features/demo/types.ts",
        ),
      ],
      invalid: [
        invalid("export const first = 1, second = 2;"),
        invalid("export const { first, second } = object;"),
        invalid("export type First = string; export type Second = number;"),
        invalid("export default () => 1;"),
      ],
    },
    "extracted-units": {
      valid: [
        valid("export const parse = () => 1;"),
        valid("const parse = () => 1; export { parse };"),
        valid(
          "export const fixture = () => 1;",
          "server/src/privacy/domain/parse/parse.spec.ts",
        ),
        valid(
          "class Handler { constructor(private readonly port: Port) {} }",
          "server/src/privacy/application/commands/handler/handler.ts",
        ),
      ],
      invalid: [
        invalid("const limit = 10; export const parse = () => limit;"),
        invalid(
          "class Handler { private parse() { return 1; } }",
          1,
          "server/src/privacy/application/commands/handler/handler.ts",
        ),
        invalid(
          "class Handler { #parse() { return 1; } }",
          1,
          "server/src/privacy/application/commands/handler/handler.ts",
        ),
        invalid(
          "class Handler { private parse = () => 1; }",
          1,
          "server/src/privacy/application/commands/handler/handler.ts",
        ),
      ],
    },
    "arrow-functions": {
      valid: [
        "export const parse = () => 1;",
        "class Handler { parse() { return 1; } }",
        "const obj = { parse() { return 1; }, get value() { return 1; } };",
      ],
      invalid: [
        invalid("export function parse() { return 1; }"),
        invalid("const parse = function () { return 1; };"),
      ],
    },
    "import-boundaries": {
      valid: [
        valid('import { Item } from "#features/demo/model/item";'),
        valid(
          'import { Injectable } from "@nestjs/common"; import { Item } from "@budget/domain";',
          "server/src/privacy/application/commands/parse/parse.ts",
        ),
        valid(
          'import { Item } from "#domain/shared/item";',
          "server/src/privacy/domain/ports/item/item.port.ts",
        ),
        valid(
          'export { Item } from "#features/demo";',
          "client/src/pages/home/home.tsx",
        ),
        valid(
          'import { AuthModule } from "@auth/auth.module"; import { TOKEN_PORT } from "@auth/domain/ports/token.port";',
          "server/src/privacy/privacy.module.ts",
        ),
        valid(
          'import { randomUUID } from "node:crypto";',
          "server/src/privacy/domain/entities/item/item.ts",
        ),
        valid(
          'import { fixture } from "@privacy/testing/fixture";',
          "server/src/privacy/domain/entities/item/item.spec.ts",
        ),
      ],
      invalid: [
        invalid('import { Item } from "#features/other/model/item";'),
        invalid('export { Item } from "#features/other/model/item";'),
        invalid('const result = import("#features/demo/api/request");'),
        invalid('const result = require("#features/other/model/item");'),
        invalid('type Item = import("#features/other/model/item").Item;'),
        invalid(
          'import React from "react";',
          1,
          "server/src/privacy/domain/entities/item/item.ts",
        ),
        invalid(
          'import { Item } from "@privacy/infrastructure/item";',
          1,
          "server/src/privacy/application/commands/item/item.ts",
        ),
        invalid(
          'import { Item } from "@vault-protocol/application/item";',
          1,
          "server/src/privacy/application/commands/item/item.ts",
        ),
        invalid(
          'import type { Item } from "@budget/domain";',
          1,
          "server/src/privacy/presentation/dto/item/item.dto.ts",
        ),
        invalid(
          'import { Item } from "#features/demo/ui/Item";',
          1,
          "client/src/pages/home/home.tsx",
        ),
        invalid(
          'import { Item } from "#features/demo/api/item";',
          1,
          "client/src/features/demo/store/item/item.ts",
        ),
        invalid(
          'import { Bar } from "@nivo/bar";',
          1,
          "client/src/features/demo/ui/Chart/Chart.tsx",
        ),
      ],
    },
    "pure-model": {
      valid: [
        valid("export const parse = (input: string): string => input.trim();"),
        valid(
          'import { create } from "zustand";',
          "client/src/features/demo/store/demo/demo.ts",
        ),
      ],
      invalid: [
        invalid('import React from "react";'),
        invalid("export class Item {}"),
        invalid('export const parse = async () => "ready";'),
        invalid('export const parse = () => fetch("/api");'),
      ],
    },
    "dto-contract": {
      valid: [
        valid(
          "export interface Input { value: string }",
          "server/src/privacy/presentation/dto/input/input.dto.ts",
        ),
        valid(
          "export type Input = z.infer<typeof schema>;",
          "server/src/privacy/presentation/dto/input/input.dto.ts",
        ),
      ],
      invalid: [
        invalid(
          "export const Input = z.object({});",
          1,
          "server/src/privacy/presentation/dto/input/input.dto.ts",
        ),
      ],
    },
    "named-patterns": {
      valid: [
        valid(
          "export const email = /@/;",
          "server/src/privacy/domain/email/email.pattern.ts",
        ),
        valid(
          "const example = /test/;",
          "client/src/features/demo/model/parse/parse.pattern.ts",
        ),
      ],
      invalid: [
        invalid("export const email = /@/;"),
        invalid('export const email = new RegExp("@");'),
        invalid('export const email = RegExp("@");'),
      ],
    },
    "design-tokens": {
      valid: [
        valid(
          'const view = <div className="bg-surface p-4" style={{ width }} />;',
          "client/src/features/demo/ui/Panel/Panel.tsx",
        ),
      ],
      invalid: [
        invalid(
          'const view = <div className="bg-[#123456] dark:bg-black p-[3px]" />;',
          1,
          "client/src/features/demo/ui/Panel/Panel.tsx",
        ),
        invalid(
          'const view = <div style={{ color: "red" }} />;',
          1,
          "client/src/features/demo/ui/Panel/Panel.tsx",
        ),
      ],
    },
    "react-components": {
      valid: [
        valid(
          "export const Panel = (): React.JSX.Element => <div />;",
          "client/src/features/demo/ui/Panel/Panel.tsx",
        ),
        valid(
          "export const Panel = (): React.JSX.Element | null => null;",
          "client/src/features/demo/ui/Panel/Panel.tsx",
        ),
      ],
      invalid: [
        invalid(
          "export const Panel = () => <div />;",
          1,
          "client/src/features/demo/ui/Panel/Panel.tsx",
        ),
      ],
    },
    "unit-layout": {
      valid: [
        valid("export const main = 1;", "server/src/main.ts"),
        valid(
          "export const API_CONTRACT = {};",
          "client/src/features/demo/api/constants.ts",
        ),
      ],
      invalid: [
        invalid(
          "export const parse = 1;",
          2,
          "server/src/privacy/application/parse.ts",
        ),
      ],
    },
  };
  cases["import-boundaries"].invalid.push(
    invalid(
      'import { Item } from "@privacy/domain/entities/item";',
      1,
      "server/src/privacy/presentation/controllers/privacy/privacy.controller.ts",
    ),
  );
  cases["import-boundaries"].invalid.push(
    invalid(
      'import { Item } from "@shared/infrastructure/domain/item";',
      1,
      "server/src/privacy/domain/entities/item/item.ts",
    ),
  );
  cases["import-boundaries"].valid.push(
    valid(
      'export { parse } from "./parse";',
      "packages/domain/src/transaction/parse/index.ts",
    ),
  );
  cases["blank-line-after-if"] = {
    valid: [
      {
        ...valid("if (ready) { return; }\n\nnext();"),
        options: [{ blankLine: "always", prev: "if", next: "*" }],
      },
      {
        ...valid("const parse = () => { if (ready) { return; } };"),
        options: [{ blankLine: "always", prev: "if", next: "*" }],
      },
    ],
    invalid: [
      {
        ...invalid("if (ready) { next(); }\nfinish();"),
        options: [{ blankLine: "always", prev: "if", next: "*" }],
        output: "if (ready) { next(); }\n\nfinish();",
      },
    ],
  };
  cases["arrow-functions"].invalid.push(
    invalid("declare function decode(value: string): string;"),
  );
  cases["review-unknown"] = {
    valid: [
      "export interface Response { readonly name: string }",
      'const description = "unknown";',
      "try { await operation(); } catch (failure: unknown) { if (failure instanceof Error) { report(failure); } }",
      "void operation().catch((failure: unknown) => { if (failure instanceof Error) { report(failure); } });",
      'import { isRecord } from "#shared/lib/is-record"; const locationState: unknown = location.state; const requiresStepUp = isRecord(locationState) && locationState.reason === "step-up-required";',
      "type ExternalMessage = MessageEvent<unknown>;",
      "type DictionaryGuard = (value: unknown) => value is Record<string, unknown>;",
      "const mapError = (error: unknown): string => error instanceof Error ? error.message : 'failed';",
      "export const stringifyBoundary = (payload: unknown): string => String(payload);",
    ],
    invalid: [
      invalid("export type Payload = unknown;"),
      invalid("export type Fields = Record<string, unknown>;"),
      invalid("export interface Payload { readonly value: unknown }"),
      invalid(
        "export const passthrough = (failure: unknown): unknown => failure;",
        2,
      ),
    ],
  };
  cases["prefer-immutable"] = {
    valid: [
      "const values: readonly number[] = [1];",
      "const values: ReadonlyArray<number> = input.map((item) => item + 1);",
      "type Data = Readonly<{ name: string; items: readonly number[] }>",
      "class Item { constructor() { this.value = 1; } }",
      'import { produce as update } from "immer"; const next = update(input, (draft) => { draft.items.push(1); draft.name = "updated"; });',
      "secret.fill(0);",
      'import { useRef } from "react"; const generation = useRef(0); generation.current += 1; generation.current = 0;',
      'import { useRef } from "react"; const videoRef = useRef(null); const video = videoRef.current; if (video) { video.srcObject = stream; }',
      "const createState = () => { let value = 0; return { get: () => value, set: (next) => { value = next; } }; };",
      'const anchor = document.createElement("a"); anchor.href = url; anchor.download = "backup.txt";',
      "class Deferred { private resolvePromise = (_value: number): void => {}; constructor() { new Promise<number>((resolve) => { this.resolvePromise = resolve; }); } }",
      "for (let index = 0; index < values.length; index += 1) { visit(values[index]); }",
      "let secret: Uint8Array | undefined; try { secret = value; } finally { secret?.fill(0); }",
    ],
    invalid: [
      invalid("let count = 0; count += 1;"),
      invalid("let count = 0; const read = () => count; count += 1;"),
      invalid(
        "let count = 0; const increment = () => { count += 1; }; increment();",
      ),
      invalid(
        "let bytes: Uint8Array | undefined; try { bytes = value; } finally { inspect(bytes); }",
      ),
      invalid("interface Input { items: string[] }", 2),
      invalid("const list: Array<number> = input;"),
      invalid("existing.value = 1;"),
      invalid(
        "class Item { constructor(state) { this.state = state; this.state.value = 1; } }",
      ),
      invalid("for (let item of values) { visit(item); }"),
      invalid(
        "class Deferred { constructor() { new Promise((resolve) => { queueMicrotask(() => { this.value = 1; }); }); } }",
      ),
      invalid("existing.value++;"),
      invalid("delete existing.value;"),
      invalid("list.push(1);"),
      invalid(
        'import { produce } from "immer"; const next = produce(input, (draft) => { external.value = 1; });',
      ),
      invalid(
        'import { produce } from "immer"; const run = () => { const produce = (base, recipe) => recipe(base); return produce(input, (draft) => { draft.value = 1; }); };',
      ),
    ],
  };
  assert.deepEqual(
    Object.keys(cases).sort(),
    Object.keys(plugin.rules).sort(),
    "Every custom rule needs behavioral tests.",
  );
  for (const [name, suite] of Object.entries(cases)) {
    tester.run(name, plugin.rules[name], suite);
  }
});

test("real Oxlint loads the plugin and native rules, including const assertions", () => {
  const directory = mkdtempSync(path.join(tmpdir(), "budget-oxlint-"));
  try {
    const source = path.join(
      directory,
      "client/src/features/demo/model/parse/parse.ts",
    );
    mkdirSync(path.dirname(source), { recursive: true });
    writeFileSync(
      path.join(path.dirname(source), "index.ts"),
      'export { parse } from "./parse";',
    );
    writeFileSync(source, 'export const parse = "ready" as const;');
    const run = spawnSync(
      process.execPath,
      [
        "node_modules/oxlint/bin/oxlint",
        "-c",
        path.resolve("client/.oxlintrc.json"),
        "--format",
        "json",
        source,
      ],
      { encoding: "utf8" },
    );
    assert.equal(run.status, 1, run.stderr);
    const result = JSON.parse(run.stdout);
    assert.ok(
      result.diagnostics.some(
        (entry) => entry.code === "budget(no-const-assertions)",
      ),
      run.stdout,
    );
    assert.ok(
      !result.diagnostics.some((entry) =>
        /Failed|panic|unknown/i.test(entry.message),
      ),
      run.stdout,
    );
    writeFileSync(
      source,
      "export const parse = (value: string): string => value.trim();",
    );
    const clean = spawnSync(
      process.execPath,
      [
        "node_modules/oxlint/bin/oxlint",
        "-c",
        path.resolve("client/.oxlintrc.json"),
        "--deny-warnings",
        "--format",
        "json",
        source,
      ],
      { encoding: "utf8" },
    );
    assert.equal(clean.status, 0, clean.stdout + clean.stderr);
    writeFileSync(source, 'export const parse: any = "ready";');
    const unsafe = spawnSync(
      process.execPath,
      [
        "node_modules/oxlint/bin/oxlint",
        "-c",
        path.resolve("client/.oxlintrc.json"),
        "--format",
        "json",
        source,
      ],
      { encoding: "utf8" },
    );
    assert.equal(unsafe.status, 1, unsafe.stderr);
    assert.ok(
      JSON.parse(unsafe.stdout).diagnostics.some(
        (entry) => entry.code === "typescript(no-explicit-any)",
      ),
    );
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("policy coverage rejects new, changed and stale AI instructions and disabled rules", async () => {
  const { validateCoverage } =
    await import("../lint/check-policy-coverage.mjs");
  assert.deepEqual(validateCoverage().errors, []);
  const directory = mkdtempSync(path.join(tmpdir(), "budget-policy-"));
  try {
    cpSync("ai", path.join(directory, "ai"), { recursive: true });
    for (const file of [
      "scripts/quality/lint/policy-coverage.json",
      ".oxlintrc.json",
      "client/.oxlintrc.json",
      "server/.oxlintrc.json",
      "packages/domain/.oxlintrc.json",
    ]) {
      const target = path.join(directory, file);
      mkdirSync(path.dirname(target), { recursive: true });
      writeFileSync(target, readFileSync(file));
    }
    const sharedFile = path.join(directory, ".oxlintrc.json");
    const shared = JSON.parse(readFileSync(sharedFile, "utf8"));
    shared.rules["typescript/ban-ts-comment"] = [
      "error",
      { "ts-nocheck": true, "ts-expect-error": true, "ts-ignore": true },
    ];
    writeFileSync(sharedFile, JSON.stringify(shared));
    assert.deepEqual(
      validateCoverage(directory).errors,
      [],
      "Option key order must not be treated as weakened enforcement.",
    );
    writeFileSync(path.join(directory, "ai/rules/new.md"), "# New");
    assert.ok(
      validateCoverage(directory).errors.some((entry) =>
        entry.includes("Missing policy coverage"),
      ),
    );
    writeFileSync(
      path.join(directory, "ai/rules/backend-code.md"),
      "# Changed",
    );
    assert.ok(
      validateCoverage(directory).errors.some((entry) =>
        entry.includes("Policy changed"),
      ),
    );
    rmSync(path.join(directory, "ai/rules/backend-testing.md"));
    assert.ok(
      validateCoverage(directory).errors.some((entry) =>
        entry.includes("Stale policy coverage"),
      ),
    );
    const file = path.join(directory, "client/.oxlintrc.json");
    const config = JSON.parse(readFileSync(file, "utf8"));
    config.rules["budget/import-boundaries"] = "off";
    writeFileSync(file, JSON.stringify(config));
    assert.ok(
      validateCoverage(directory).errors.some((entry) =>
        entry.includes("Missing active client rule"),
      ),
    );
    config.rules["budget/import-boundaries"] = "error";
    config.overrides.push({
      files: ["**/*.spec.ts"],
      rules: { "budget/no-suppressions": "off" },
    });
    config.extends = [];
    writeFileSync(file, JSON.stringify(config));
    const weakened = validateCoverage(directory).errors;
    assert.ok(
      weakened.some((entry) =>
        entry.includes(
          "Override weakens mandatory client rule budget/no-suppressions",
        ),
      ),
    );
    assert.ok(
      weakened.some((entry) =>
        entry.includes("Missing shared Oxlint configuration"),
      ),
    );
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("standalone AST check cannot be bypassed with oxlint-disable and rejects enum casts", () => {
  const directory = mkdtempSync(path.join(tmpdir(), "budget-strict-"));
  try {
    const source = path.join(directory, "fixture.ts");
    writeFileSync(
      source,
      "// oxlint-disable\nconst keys = Object.keys(Status) as Array<keyof typeof Status>;",
    );
    const run = spawnSync(
      process.execPath,
      ["scripts/quality/ts-strict-ast-check.cjs", "all", source],
      { encoding: "utf8" },
    );
    assert.equal(run.status, 1);
    assert.match(run.stderr, /suppression directive/);
    assert.match(run.stderr, /type assertion/);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
