import { describe, expect, it } from 'vitest';

import { buildEnrollmentTranscript } from '#shared/adapters/vault-protocol/enrollment-transcript/testing/build-transcript';

describe('buildEnrollmentTranscript', () => {
  it('creates a deterministic recovery transcript fixture', () => {
    expect(buildEnrollmentTranscript()).toMatchObject({
      purpose: 'recovery',
      accountId: 'account',
      workspaceId: 'workspace',
      vaultId: 'vault',
      keyId: 'key',
      deviceId: 'device',
      createdAt: 1_000,
      expiresAt: 61_000,
    });
  });
});
