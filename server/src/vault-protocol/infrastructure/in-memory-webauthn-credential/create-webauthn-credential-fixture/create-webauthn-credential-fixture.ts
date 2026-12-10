import type { CreateWebauthnCredential } from '@vault-protocol/domain/ports/webauthn-credential.repository';

interface WebauthnCredentialFixture {
  readonly userId: string;
  readonly credentialId: string;
  readonly publicKey: Uint8Array<ArrayBuffer>;
  readonly counter: number;
  readonly transports: ReadonlyArray<string>;
  readonly supportsPrf: boolean;
}

export const createWebauthnCredentialFixture = (): WebauthnCredentialFixture =>
  ({
    userId: 'user-1',
    credentialId: 'credential-1',
    publicKey: new Uint8Array([1, 2, 3]),
    counter: 0,
    transports: ['internal'],
    supportsPrf: true,
  }) satisfies CreateWebauthnCredential;
