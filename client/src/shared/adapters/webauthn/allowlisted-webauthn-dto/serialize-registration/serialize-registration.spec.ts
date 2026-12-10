import { afterEach, describe, expect, it, vi } from 'vitest';

import { serializeRegistration } from '#shared/adapters/webauthn/allowlisted-webauthn-dto/serialize-registration';

class FakeAttestationResponse implements AuthenticatorAttestationResponse {
  readonly clientDataJSON = new Uint8Array([1]).buffer;
  readonly attestationObject = new Uint8Array([2]).buffer;

  getAuthenticatorData(): ArrayBuffer {
    return new ArrayBuffer(0);
  }

  getPublicKey(): ArrayBuffer | null {
    return new ArrayBuffer(0);
  }

  getPublicKeyAlgorithm(): COSEAlgorithmIdentifier {
    return -7;
  }

  getTransports(): [] {
    return [];
  }
}

class FakePublicKeyCredential implements PublicKeyCredential {
  readonly id = 'credential-registration';
  readonly rawId = new Uint8Array([3]).buffer;
  readonly response = new FakeAttestationResponse();
  readonly type = 'public-key';
  readonly authenticatorAttachment = 'cross-platform';

  getClientExtensionResults(): AuthenticationExtensionsClientOutputs {
    return {};
  }

  toJSON(): RegistrationResponseJSON {
    return {
      id: this.id,
      rawId: 'Aw',
      type: this.type,
      response: {
        clientDataJSON: 'AQ',
        authenticatorData: '',
        attestationObject: 'Ag',
        publicKeyAlgorithm: -7,
        transports: [],
      },
      clientExtensionResults: {},
    };
  }
}

describe('serializeRegistration', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('serializes the registration response without extension output', () => {
    vi.stubGlobal('PublicKeyCredential', FakePublicKeyCredential);
    vi.stubGlobal('AuthenticatorAttestationResponse', FakeAttestationResponse);

    expect(serializeRegistration(new FakePublicKeyCredential())).toEqual({
      id: 'credential-registration',
      rawId: 'Aw',
      type: 'public-key',
      response: {
        clientDataJSON: 'AQ',
        attestationObject: 'Ag',
      },
    });
  });
});
