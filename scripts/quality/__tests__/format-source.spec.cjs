const { test } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { formatSource } = require("../format-source.cjs");

const filename = path.resolve("client/src/__format__/example.ts");

test("formats an early return as a block followed by exactly one blank line", async () => {
  const formatted = await formatSource(
    "const run = () => { if (expression) return; restOfTheCode(); };",
    filename,
  );
  assert.equal(
    formatted,
    "const run = () => {\n  if (expression) {\n    return;\n  }\n\n  restOfTheCode();\n};\n",
  );
  assert.equal(await formatSource(formatted, filename), formatted);
});

test("retains the else chain, trailing comments and the next statement comment", async () => {
  const formatted = await formatSource(
    "if (ready) { next(); } else if (pending) { wait(); } // guard\n// Next phase\nfinish();",
    filename,
  );
  assert.match(formatted, /} else if \(pending\)/);
  assert.match(formatted, /} \/\/ guard\n\n\/\/ Next phase\nfinish/);
  assert.equal(await formatSource(formatted, filename), formatted);
});

test("does not add an empty line at the end of a block or after return itself", async () => {
  const formatted = await formatSource(
    "const run = () => { if (ready) { return; } };",
    filename,
  );
  assert.equal(
    formatted,
    "const run = () => {\n  if (ready) {\n    return;\n  }\n};\n",
  );
});
