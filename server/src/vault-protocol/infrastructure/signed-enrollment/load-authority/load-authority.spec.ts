import { drizzle } from 'drizzle-orm/node-postgres';
import { Client } from 'pg';
import * as schema from '@shared/infrastructure/database/schema';
import { SignedEnrollment } from '@vault-protocol/domain/entities/signed-enrollment';
import { buildEnrollmentTranscript } from '@vault-protocol/testing/build-enrollment-transcript';
import { loadSignedEnrollmentAuthority } from '@vault-protocol/infrastructure/signed-enrollment/load-authority';

describe('loadSignedEnrollmentAuthority', () => {
  it('returns an empty authority when no vault exists in the workspace scope', async () => {
    const client = new Client();
    Object.defineProperty(client, 'query', {
      value: jest.fn().mockResolvedValue({ rows: [] }),
    });
    const database = drizzle(client, { schema });
    const enrollment = new SignedEnrollment({
      intent: buildEnrollmentTranscript(),
      state: { kind: 'pending' },
    });

    const authority = await database.transaction((transaction) =>
      loadSignedEnrollmentAuthority(transaction, enrollment),
    );

    expect(authority).toEqual({ kind: 'empty' });
  });
});
