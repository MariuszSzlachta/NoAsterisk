import { drizzle } from 'drizzle-orm/node-postgres';
import { Client } from 'pg';
import * as schema from '@shared/infrastructure/database/schema';
import { buildEnrollmentTranscript } from '@vault-protocol/testing/build-enrollment-transcript';
import { findSignedEnrollmentChallenge } from '@vault-protocol/infrastructure/signed-enrollment/find-challenge';

describe('findSignedEnrollmentChallenge', () => {
  it('rejects a challenge lookup when the scoped challenge is absent', async () => {
    const snapshot = buildEnrollmentTranscript();
    const client = new Client();
    Object.defineProperty(client, 'query', {
      value: jest.fn().mockResolvedValue({ rows: [] }),
    });
    const database = drizzle(client, { schema });

    await expect(
      database.transaction((transaction) =>
        findSignedEnrollmentChallenge(transaction, {
          ...snapshot,
          challenge: 'missing-challenge',
        }),
      ),
    ).rejects.toThrow('Enrollment unavailable');
  });
});
