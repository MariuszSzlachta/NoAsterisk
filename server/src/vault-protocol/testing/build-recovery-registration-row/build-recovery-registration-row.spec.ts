import { buildRecoveryRegistrationRow } from '@vault-protocol/testing/build-recovery-registration-row';

describe('buildRecoveryRegistrationRow', () => {
  it('converts registration timestamps to dates and applies row overrides', () => {
    const row = buildRecoveryRegistrationRow();

    expect(row).toMatchObject({
      userId: '00000000-0000-4000-8000-000000000002',
      deviceId: 'test-device',
      consumedAt: null,
    });
    expect(row.createdAt).toEqual(new Date(1_000));
    expect(row.expiresAt).toEqual(new Date(61_000));
    expect(
      buildRecoveryRegistrationRow({ deviceId: 'override-device' }).deviceId,
    ).toBe('override-device');
  });
});
