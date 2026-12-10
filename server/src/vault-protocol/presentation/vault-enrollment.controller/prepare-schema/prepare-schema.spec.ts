import { prepareSchema } from '@vault-protocol/presentation/vault-enrollment.controller/prepare-schema';

describe('prepareSchema', () => {
  it('accepts a confirmed device enrollment request', () => {
    expect(
      prepareSchema.safeParse({
        deviceId: 'device-1',
        recoveryConfirmed: true,
      }).success,
    ).toBe(true);
  });
});
