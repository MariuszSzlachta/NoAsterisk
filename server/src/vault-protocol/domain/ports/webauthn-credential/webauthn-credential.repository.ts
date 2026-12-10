import type {
  CreateWebauthnCredential,
  StoredWebauthnCredential,
} from '@vault-protocol/domain/ports/webauthn-credential/types';

export interface WebauthnCredentialRepository {
  create(input: CreateWebauthnCredential): Promise<void>;
  findActiveByCredentialId(
    credentialId: string,
  ): Promise<StoredWebauthnCredential | undefined>;
  listActiveByUserId(
    userId: string,
  ): Promise<ReadonlyArray<StoredWebauthnCredential>>;
  updateCounter(credentialId: string, counter: number): Promise<void>;
  revoke(userId: string, credentialId: string): Promise<void>;
}
