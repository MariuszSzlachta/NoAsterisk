import { buildEnrollmentTranscript } from '@vault-protocol/testing/build-enrollment-transcript';

describe('buildEnrollmentTranscript', () => {
  it('builds a deterministic recovery transcript', () => {
    expect(buildEnrollmentTranscript()).toMatchObject({
      purpose: 'recovery',
      accountId: 'account',
      workspaceId: 'workspace',
      vaultId: 'vault',
      keyId: 'key',
      deviceId: 'device',
    });
  });
});
