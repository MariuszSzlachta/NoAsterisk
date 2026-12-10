import { drizzle } from 'drizzle-orm/node-postgres';
import { Client } from 'pg';
import * as schema from '@shared/infrastructure/database/schema';
import { EnrollmentTranscript } from '@vault-protocol/domain/value-objects/enrollment-transcript';
import { buildEnrollmentTranscript } from '@vault-protocol/testing/build-enrollment-transcript';
import { SignedEnrollment } from '@vault-protocol/domain/entities/signed-enrollment';
import { saveSignedEnrollmentDevice } from '@vault-protocol/infrastructure/signed-enrollment/save-device';

describe('saveSignedEnrollmentDevice', () => {
  it('fails closed when the enrollment keyset cannot be found', async () => {
    const client = new Client();
    Object.defineProperty(client, 'query', {
      value: jest.fn().mockResolvedValue({ rows: [] }),
    });
    const database = drizzle(client, { schema });
    const transcript = buildEnrollmentTranscript();
    const enrollmentTranscript = new EnrollmentTranscript(transcript);
    const enrollment = new SignedEnrollment({
      intent: transcript,
      state: { kind: 'pending' },
    });

    await expect(
      database.transaction((transaction) =>
        saveSignedEnrollmentDevice(
          transaction,
          enrollmentTranscript,
          new Uint8Array(32),
          enrollment,
        ),
      ),
    ).rejects.toThrow('Enrollment unavailable');
  });
});
