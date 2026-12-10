import { describe, expect, it } from 'vitest';

import { TRUSTED_DEVICE_ENROLLMENT_CONSTANTS } from '#shared/adapters/vault-protocol/trusted-device-enrollment/protocol-constants';

describe('TRUSTED_DEVICE_ENROLLMENT_CONSTANTS', () => {
  it('keeps the protocol wire values and payload limits stable', () => {
    expect(TRUSTED_DEVICE_ENROLLMENT_CONSTANTS).toEqual({
      formatVersion: 1,
      kind: 'budgetflow/trusted-device-qr',
      domain: 'budgetflow/trusted-device-qr/v1',
      maxRequestBytes: 8_192,
      maxResponseBytes: 32_768,
      maxIdLength: 128,
    });
  });
});
