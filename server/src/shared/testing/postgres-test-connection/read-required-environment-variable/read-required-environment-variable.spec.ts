import { describe, expect, it } from '@jest/globals';

import { readRequiredEnvironmentVariable } from '@shared/testing/postgres-test-connection/read-required-environment-variable';

describe('readRequiredEnvironmentVariable', () => {
  it('returns a configured non-empty value', () => {
    expect(
      readRequiredEnvironmentVariable(
        { DATABASE_USER: 'budget_test' },
        'DATABASE_USER',
      ),
    ).toBe('budget_test');
  });

  it.each([undefined, ''])('rejects a missing or empty value: %s', (value) => {
    expect(() =>
      readRequiredEnvironmentVariable(
        { DATABASE_USER: value },
        'DATABASE_USER',
      ),
    ).toThrow('DATABASE_USER is required');
  });
});
