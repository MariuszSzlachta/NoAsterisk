import { drizzle } from 'drizzle-orm/node-postgres';
import { Client } from 'pg';
import * as schema from '@shared/infrastructure/database/schema';
import { buildEnrollmentTranscript } from '@vault-protocol/testing/build-enrollment-transcript';
import { lockSignedEnrollment } from '@vault-protocol/infrastructure/signed-enrollment/lock-enrollment';

describe('lockSignedEnrollment', () => {
  it('executes both advisory locks inside the transaction boundary', async () => {
    const client = new Client();
    const query = jest.fn().mockResolvedValue({ rows: [] });
    Object.defineProperty(client, 'query', {
      value: query,
    });
    const database = drizzle(client, { schema });

    await database.transaction((transaction) =>
      lockSignedEnrollment(transaction, buildEnrollmentTranscript()),
    );

    expect(query).toHaveBeenCalledTimes(4);
  });
});
