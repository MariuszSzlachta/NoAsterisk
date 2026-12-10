import { createPostgresQueryFixture } from '@privacy/testing/postgres-query-fixture';

describe('createPostgresQueryFixture', () => {
  it('provides a Drizzle database and a query mock with empty default rows', async (): Promise<void> => {
    const fixture = createPostgresQueryFixture();

    await expect(fixture.query({ text: 'select 1' }, [])).resolves.toEqual({
      rows: [],
    });
    expect(fixture.database).toBeDefined();
  });
});
