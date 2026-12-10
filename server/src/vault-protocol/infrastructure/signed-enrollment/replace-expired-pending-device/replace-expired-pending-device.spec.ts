import { drizzle } from 'drizzle-orm/node-postgres';
import { Client } from 'pg';
import * as schema from '@shared/infrastructure/database/schema';
import { SignedEnrollment } from '@vault-protocol/domain/entities/signed-enrollment';
import { buildEnrollmentTranscript } from '@vault-protocol/testing/build-enrollment-transcript';
import { replaceExpiredPendingEnrollmentDevice } from '@vault-protocol/infrastructure/signed-enrollment/replace-expired-pending-device';

describe('replaceExpiredPendingEnrollmentDevice', () => {
  it('leaves the transaction unchanged when no device binding exists', async () => {
    const client = new Client();
    Object.defineProperty(client, 'query', {
      value: jest.fn().mockResolvedValue({ rows: [] }),
    });
    const database = drizzle(client, { schema });
    const enrollment = new SignedEnrollment({
      intent: buildEnrollmentTranscript(),
      state: { kind: 'pending' },
    });

    await database.transaction((transaction) =>
      replaceExpiredPendingEnrollmentDevice(transaction, enrollment),
    );

    expect(enrollment.snapshot.state).toEqual({ kind: 'pending' });
  });
});
