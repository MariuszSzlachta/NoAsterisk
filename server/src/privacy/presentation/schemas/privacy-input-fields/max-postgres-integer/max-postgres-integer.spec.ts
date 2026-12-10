import { maxPostgresInteger } from '@privacy/presentation/schemas/privacy-input-fields/max-postgres-integer';

describe('maxPostgresInteger', () => {
  it('matches the maximum signed PostgreSQL integer', () => {
    expect(maxPostgresInteger).toBe(2147483647);
  });
});
