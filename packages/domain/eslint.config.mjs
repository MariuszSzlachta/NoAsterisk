import eslint from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import {
  policyRules,
  policyPlugin,
} from '../../scripts/quality/lint/eslint-policy.mjs';

export default tseslint.config(
  { ignores: ['dist/**', 'coverage/**', 'node_modules/**'] },
  {
    files: ['src/**/*.ts'],
    extends: [
      eslint.configs.recommended,
      ...tseslint.configs.strictTypeChecked,
    ],
    languageOptions: {
      globals: globals.node,
      parserOptions: {
        project: './tsconfig.eslint.json',
        tsconfigRootDir: import.meta.dirname,
      },
    },
    linterOptions: {
      noInlineConfig: true,
      reportUnusedDisableDirectives: 'error',
    },
    plugins: { budget: policyPlugin },
    rules: {
      ...policyRules,
      '@typescript-eslint/explicit-module-boundary-types': 'error',
    },
  },
);
