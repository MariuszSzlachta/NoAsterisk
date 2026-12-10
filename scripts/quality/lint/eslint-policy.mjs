// Type-aware checks stay in ESLint. Oxlint owns syntax, React and architecture checks.
export { default as policyPlugin } from "./plugin.mjs";

export const policyRules = {
  "budget/review-unknown": "warn",
  "budget/prefer-immutable": "warn",
  "budget/arrow-functions": "error",
  "@typescript-eslint/prefer-readonly": "error",
  "@typescript-eslint/no-explicit-any": "error",
  "@typescript-eslint/no-non-null-assertion": "error",
  "@typescript-eslint/consistent-type-assertions": [
    "error",
    { assertionStyle: "never" },
  ],
  "@typescript-eslint/consistent-type-definitions": ["error", "interface"],
  "@typescript-eslint/ban-ts-comment": [
    "error",
    { "ts-ignore": true, "ts-expect-error": true, "ts-nocheck": true },
  ],
  "@typescript-eslint/no-floating-promises": "error",
  "@typescript-eslint/no-misused-promises": "error",
  "@typescript-eslint/switch-exhaustiveness-check": [
    "error",
    { considerDefaultExhaustiveForUnions: false },
  ],
  "@typescript-eslint/no-unsafe-assignment": "error",
  "@typescript-eslint/no-unsafe-call": "error",
  "@typescript-eslint/no-unsafe-member-access": "error",
  "@typescript-eslint/no-unsafe-return": "error",
  "@typescript-eslint/no-unsafe-argument": "error",
  curly: ["error", "all"],
  "padding-line-between-statements": [
    "error",
    { blankLine: "always", prev: "if", next: "*" },
  ],
  eqeqeq: ["error", "always"],
  "no-eval": "error",
  "no-new-func": "error",
  "no-implied-eval": "error",
};
