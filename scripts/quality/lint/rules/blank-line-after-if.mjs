import { createRequire } from "node:module";

const require = createRequire(
  new URL("../../../../client/package.json", import.meta.url),
);
const { builtinRules } = require("eslint/use-at-your-own-risk");
const rule = builtinRules.get("padding-line-between-statements");

if (!rule) {
  throw new Error(
    "The installed ESLint must provide padding-line-between-statements; review the formatting policy before upgrading.",
  );
}

// Reuse ESLint's token-aware fixer in Oxlint instead of maintaining a second implementation.
export default rule;
