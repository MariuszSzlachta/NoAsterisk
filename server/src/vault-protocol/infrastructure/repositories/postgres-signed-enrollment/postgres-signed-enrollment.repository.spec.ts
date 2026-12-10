import { drizzle } from 'drizzle-orm/node-postgres';
import { Client } from 'pg';
import * as schema from '@shared/infrastructure/database/schema';
import type { EnrollmentProofVerifierPort } from '@vault-protocol/domain/ports/enrollment-proof-verifier';
import type { VaultSignatureVerifierPort } from '@vault-protocol/domain/ports/vault-signature-verifier';
import { buildVaultSignatureFixture } from '@vault-protocol/testing/build-vault-signature-fixture';
import { PostgresSignedEnrollmentRepository } from '@vault-protocol/infrastructure/repositories/postgres-signed-enrollment';

describe('PostgresSignedEnrollmentRepository', () => {
  it('prepares an initial enrollment with an empty authority and opaque fixture data', async () => {
    const client = new Client();
    Object.defineProperty(client, 'query', {
      value: jest.fn().mockResolvedValue({ rows: [] }),
    });
    const database = drizzle(client, { schema });
    const signature = buildVaultSignatureFixture();
    const proofs: EnrollmentProofVerifierPort = {
      verify: async () => true,
    };
    const signatures: VaultSignatureVerifierPort = {
      verifyDevice: async () => true,
      verifyRecovery: async () => true,
    };
    const repository = new PostgresSignedEnrollmentRepository(
      database,
      proofs,
      signatures,
    );

    const enrollment = await repository.prepare(
      {
        purpose: 'initial',
        accountId: 'user-1',
        workspaceId: 'workspace-1',
        vaultId: 'vault-1',
        keyId: 'key-1',
        deviceId: 'device-1',
        signingPublicKey: signature.devicePublicKey,
        recoveryPublicKey: signature.recoveryPublicKey,
      },
      Date.now() + 60_000,
    );

    expect(enrollment.snapshot.intent).toMatchObject({
      purpose: 'initial',
      accountId: 'user-1',
      workspaceId: 'workspace-1',
      vaultId: 'vault-1',
      keyId: 'key-1',
      deviceId: 'device-1',
    });
    expect(enrollment.snapshot.state).toEqual({ kind: 'pending' });
    expect(enrollment.copyPreparedShare()).toHaveLength(32);
  });
});
