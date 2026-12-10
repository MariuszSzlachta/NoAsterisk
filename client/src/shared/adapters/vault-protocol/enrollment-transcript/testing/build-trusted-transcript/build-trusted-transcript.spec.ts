import { describe, expect, it } from 'vitest';

import { buildTrustedEnrollmentTranscript } from '#shared/adapters/vault-protocol/enrollment-transcript/testing/build-trusted-transcript';

describe('buildTrustedEnrollmentTranscript', () => {
  it('creates a trusted-device transcript with both device identities', () => {
    expect(buildTrustedEnrollmentTranscript()).toMatchObject({
      purpose: 'trusted',
      oldDeviceId: 'approver',
      newEphemeralPublicKey: '{"public":"ephemeral"}',
      delegationDigest: 'b'.repeat(64),
    });
  });
});
