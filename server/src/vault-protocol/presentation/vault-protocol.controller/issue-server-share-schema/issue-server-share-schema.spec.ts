import { issueServerShareSchema } from '@vault-protocol/presentation/vault-protocol.controller/issue-server-share-schema';

describe('issueServerShareSchema', () => {
  it('accepts a device identifier and rejects account overrides', () => {
    const request = { deviceId: 'device-1' };

    expect(issueServerShareSchema.safeParse(request).success).toBe(true);
    expect(
      issueServerShareSchema.safeParse({ ...request, accountId: 'other' })
        .success,
    ).toBe(false);
  });
});
