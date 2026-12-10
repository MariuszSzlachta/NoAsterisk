import { canonicalizeDeviceSignatureFixture } from '@vault-protocol/testing/canonicalize-device-signature-fixture';

describe('canonicalizeDeviceSignatureFixture', () => {
  it('sorts nested object keys while preserving array order', () => {
    expect(
      canonicalizeDeviceSignatureFixture({ z: [{ b: 1, a: 2 }], a: null }),
    ).toBe('{"a":null,"z":[{"a":2,"b":1}]}');
  });
});
