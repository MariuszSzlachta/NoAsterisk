import { registrationSchema } from '@vault-protocol/presentation/webauthn-credential.controller/registration-schema';

describe('registrationSchema', () => {
  it('accepts a public-key attestation with its required client data', () => {
    expect(
      registrationSchema.safeParse({
        vaultId: 'vault-1',
        deviceId: 'device-1',
        challenge: 'challenge-123456',
        credential: {
          id: 'credential-1',
          rawId: 'cmF3',
          type: 'public-key',
          response: {
            clientDataJSON: 'Y2xpZW50',
            attestationObject: 'YXR0',
          },
        },
      }).success,
    ).toBe(true);
  });
});
