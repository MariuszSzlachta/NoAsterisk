import { afterEach, describe, expect, it, vi } from 'vitest';

import { serializeAssertion } from '#shared/adapters/webauthn/allowlisted-webauthn-dto/serialize-assertion';

class FakeAssertionResponse implements AuthenticatorAssertionResponse {
  readonly clientDataJSON = new Uint8Array([1]).buffer;
  readonly authenticatorData = new Uint8Array([2]).buffer;
  readonly signature = new Uint8Array([3]).buffer;
  readonly userHandle = new Uint8Array([4]).buffer;

  getTransports(): [] {
    return [];
  }
}

class FakePublicKeyCredential implements PublicKeyCredential {
  readonly id = 'credential-1';
  readonly rawId = new Uint8Array([5]).buffer;
  readonly response = new FakeAssertionResponse();
  readonly type = 'public-key';
  readonly authenticatorAttachment = 'platform';

  getClientExtensionResults(): AuthenticationExtensionsClientOutputs {
    return {};
  }

  toJSON(): AuthenticationResponseJSON {
    return {
      id: this.id,
      rawId: 'BQ',
      type: this.type,
      response: {
        clientDataJSON: 'AQ',
        authenticatorData: 'Ag',
        signature: 'Aw',
        userHandle: 'BA',
      },
      clientExtensionResults: {},
    };
  }
}

describe('serializeAssertion', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('serializes only the allowlisted assertion fields', () => {
    vi.stubGlobal('PublicKeyCredential', FakePublicKeyCredential);
    vi.stubGlobal('AuthenticatorAssertionResponse', FakeAssertionResponse);

    expect(serializeAssertion(new FakePublicKeyCredential())).toEqual({
      id: 'credential-1',
      rawId: 'BQ',
      type: 'public-key',
      response: {
        clientDataJSON: 'AQ',
        authenticatorData: 'Ag',
        signature: 'Aw',
        userHandle: 'BA',
      },
    });
  });
});
