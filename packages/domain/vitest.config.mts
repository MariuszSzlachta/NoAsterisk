import { defineConfig } from 'vitest/config';
import { resolve } from 'path';

export default defineConfig({
  resolve: {
    alias: {
      '#domain/shared': resolve(import.meta.dirname, 'src/shared'),
      '#domain/transaction': resolve(import.meta.dirname, 'src/transaction'),
      '#domain/account': resolve(import.meta.dirname, 'src/account'),
      '#domain/categorization-rule': resolve(
        import.meta.dirname,
        'src/categorization-rule',
      ),
      '#domain/category': resolve(import.meta.dirname, 'src/category'),
      '#domain/budget': resolve(import.meta.dirname, 'src/budget'),
    },
  },
  test: {
    globals: false,
    include: ['src/**/*.spec.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      exclude: ['src/**/index.ts', 'src/**/types.ts', 'src/**/*.spec.ts'],
      thresholds: {
        perFile: true,
        statements: 100,
        branches: 100,
        functions: 100,
        lines: 100,
      },
    },
  },
});
