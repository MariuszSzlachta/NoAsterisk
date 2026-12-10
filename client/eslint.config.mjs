import eslint from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';

import {
  policyPlugin,
  policyRules,
} from '../scripts/quality/lint/eslint-policy.mjs';

export default tseslint.config(
  {
    ignores: [
      'dist/**',
      'node_modules/**',
      'coverage/**',
      'storybook-static/**',
      'playwright-report/**',
      'test-results/**',
    ],
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    extends: [
      eslint.configs.recommended,
      ...tseslint.configs.strictTypeChecked,
    ],
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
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
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_' },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector:
            'TSTypeReference[typeName.type="TSQualifiedName"][typeName.left.name="React"][typeName.right.name="FC"]',
          message:
            'Use a named arrow component with an explicit React.JSX.Element return type.',
        },
        {
          selector: 'TSTypeReference[typeName.name="FC"]',
          message:
            'Use an explicit React.JSX.Element return type instead of FC.',
        },
      ],
    },
  },
);
