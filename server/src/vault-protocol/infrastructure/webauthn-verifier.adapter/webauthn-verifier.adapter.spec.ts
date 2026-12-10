import { verifyAuthenticationResponse } from '@simplewebauthn/server';
import { WebauthnVerifierAdapter } from '@vault-protocol/infrastructure/webauthn-verifier.adapter';

jest.mock('@simplewebauthn/server', () => ({
  verifyAuthenticationResponse: jest.fn(),
}));

describe('WebauthnVerifierAdapter', () => {
  beforeEach(() => {
    jest.mocked(verifyAuthenticationResponse).mockClear();
  });

  it('delegates verification to the maintained library with strict RP/origin/UV policy', async () => {
    jest.mocked(verifyAuthenticationResponse).mockResolvedValue({
      verified: true,
      authenticationInfo: {
        credentialID: 'authenticator-credential-id',
        newCounter: 4,
        userVerified: true,
        credentialDeviceType: 'singleDevice',
        credentialBackedUp: false,
        origin: 'https://noasterisk.test',
        rpID: 'noasterisk.test',
      },
    });
    const adapter = new WebauthnVerifierAdapter();
    const result = await adapter.verify(
      {
        id: 'authenticator-credential-id',
        rawId: 'cmF3',
        type: 'public-key',
        response: {
          clientDataJSON: 'Y2xpZW50',
          authenticatorData: 'YXV0aA',
          signature: 'c2ln',
        },
      },
      {
        id: 'database-row-id',
        credentialId: 'authenticator-credential-id',
        publicKey: new Uint8Array(new ArrayBuffer(32)),
        counter: 3,
      },
      'challenge',
      'https://noasterisk.test',
      'noasterisk.test',
    );
    expect(result).toEqual({
      credentialId: 'authenticator-credential-id',
      newCounter: 4,
    });
    const verificationOptions = jest.mocked(verifyAuthenticationResponse).mock
      .calls[0]?.[0];
    expect(verificationOptions?.expectedChallenge).toBe('challenge');
    expect(verificationOptions?.expectedOrigin).toBe('https://noasterisk.test');
    expect(verificationOptions?.expectedRPID).toBe('noasterisk.test');
    expect(verificationOptions?.expectedType).toBe('webauthn.get');
    expect(verificationOptions?.requireUserVerification).toBe(true);
    expect(verificationOptions?.credential.id).toBe(
      'authenticator-credential-id',
    );
  });

  it('rejects an unverified assertion', async () => {
    jest.mocked(verifyAuthenticationResponse).mockResolvedValue({
      verified: false,
      authenticationInfo: {
        credentialID: 'credential',
        newCounter: 0,
        userVerified: false,
        credentialDeviceType: 'singleDevice',
        credentialBackedUp: false,
        origin: 'https://noasterisk.test',
        rpID: 'noasterisk.test',
      },
    });
    const adapter = new WebauthnVerifierAdapter();
    await expect(
      adapter.verify(
        {
          id: 'authenticator-credential-id',
          rawId: 'cmF3',
          type: 'public-key',
          response: {
            clientDataJSON: 'Y2xpZW50',
            authenticatorData: 'YXV0aA',
            signature: 'c2ln',
          },
        },
        {
          id: 'database-row-id',
          credentialId: 'authenticator-credential-id',
          publicKey: new Uint8Array(new ArrayBuffer(32)),
          counter: 0,
        },
        'challenge',
        'https://noasterisk.test',
        'noasterisk.test',
      ),
    ).rejects.toThrow('rejected');
  });

  it.each([
    ['origin', 'https://unexpected.test', 'noasterisk.test', true],
    ['relying party', 'https://noasterisk.test', 'unexpected.test', true],
    ['user verification', 'https://noasterisk.test', 'noasterisk.test', false],
  ])(
    'rejects a verified assertion with a mismatched %s policy',
    async (_, origin, rpId, userVerified) => {
      jest.mocked(verifyAuthenticationResponse).mockResolvedValue({
        verified: true,
        authenticationInfo: {
          credentialID: 'credential',
          newCounter: 1,
          userVerified,
          credentialDeviceType: 'singleDevice',
          credentialBackedUp: false,
          origin,
          rpID: rpId,
        },
      });
      const adapter = new WebauthnVerifierAdapter();
      await expect(
        adapter.verify(
          {
            id: 'authenticator-credential-id',
            rawId: 'cmF3',
            type: 'public-key',
            response: {
              clientDataJSON: 'Y2xpZW50',
              authenticatorData: 'YXV0aA',
              signature: 'c2ln',
            },
          },
          {
            id: 'database-row-id',
            credentialId: 'authenticator-credential-id',
            publicKey: new Uint8Array(new ArrayBuffer(32)),
            counter: 0,
          },
          'challenge',
          'https://noasterisk.test',
          'noasterisk.test',
        ),
      ).rejects.toThrow('policy rejected');
    },
  );

  it('copies stored transports into the verification credential', async () => {
    jest.mocked(verifyAuthenticationResponse).mockResolvedValue({
      verified: true,
      authenticationInfo: {
        credentialID: 'authenticator-credential-id',
        newCounter: 1,
        userVerified: true,
        credentialDeviceType: 'singleDevice',
        credentialBackedUp: false,
        origin: 'https://noasterisk.test',
        rpID: 'noasterisk.test',
      },
    });
    await new WebauthnVerifierAdapter().verify(
      {
        id: 'authenticator-credential-id',
        rawId: 'cmF3',
        type: 'public-key',
        response: {
          clientDataJSON: 'Y2xpZW50',
          authenticatorData: 'YXV0aA',
          signature: 'c2ln',
        },
      },
      {
        id: 'database-row-id',
        credentialId: 'authenticator-credential-id',
        publicKey: new Uint8Array(new ArrayBuffer(32)),
        counter: 0,
        transports: ['internal', 'usb'],
      },
      'challenge',
      'https://noasterisk.test',
      'noasterisk.test',
    );
    expect(
      jest.mocked(verifyAuthenticationResponse).mock.calls[0]?.[0].credential
        .transports,
    ).toEqual(['internal', 'usb']);
  });
});
