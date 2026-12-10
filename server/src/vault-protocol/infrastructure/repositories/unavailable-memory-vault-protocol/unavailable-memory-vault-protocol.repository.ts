import { Injectable } from '@nestjs/common';
import type { ServerShareRepository } from '@vault-protocol/domain/ports/server-share.repository';
import type { SyncSnapshotRepository } from '@vault-protocol/domain/ports/sync-snapshot';
import type { VaultBootstrapRepository } from '@vault-protocol/domain/ports/vault-bootstrap';
import type { VaultDeviceRepository } from '@vault-protocol/domain/ports/vault-device';
import type { VaultRotationRepository } from '@vault-protocol/domain/ports/vault-rotation';
import type { VaultSecurityRepository } from '@vault-protocol/domain/ports/vault-security';
import type { WebauthnChallengeStorePort } from '@vault-protocol/domain/ports/webauthn-challenge-store';
import type { WebauthnCredentialRepository } from '@vault-protocol/domain/ports/webauthn-credential.repository';
import { throwUnavailableVaultProtocolPersistenceError } from '@vault-protocol/infrastructure/repositories/unavailable-memory-vault-protocol/throw-unavailable-vault-protocol-persistence-error';

/** Vault v2 is PostgreSQL-only; unsupported memory mode must fail closed. */
@Injectable()
export class UnavailableMemoryVaultProtocolRepository
  implements
    ServerShareRepository,
    SyncSnapshotRepository,
    VaultBootstrapRepository,
    VaultDeviceRepository,
    VaultRotationRepository,
    VaultSecurityRepository,
    WebauthnChallengeStorePort,
    WebauthnCredentialRepository
{
  create(...args: Parameters<WebauthnCredentialRepository['create']>): never;
  create(...args: Parameters<WebauthnChallengeStorePort['create']>): never;
  create(
    ..._args:
      | Parameters<WebauthnCredentialRepository['create']>
      | Parameters<WebauthnChallengeStorePort['create']>
  ): never {
    return throwUnavailableVaultProtocolPersistenceError();
  }
  consume(..._args: Parameters<WebauthnChallengeStorePort['consume']>): never {
    return throwUnavailableVaultProtocolPersistenceError();
  }
  enroll(..._args: Parameters<ServerShareRepository['enroll']>): never {
    return throwUnavailableVaultProtocolPersistenceError();
  }
  issue(..._args: Parameters<ServerShareRepository['issue']>): never {
    return throwUnavailableVaultProtocolPersistenceError();
  }
  findLatest(
    ..._args: Parameters<SyncSnapshotRepository['findLatest']>
  ): never {
    return throwUnavailableVaultProtocolPersistenceError();
  }
  saveIfCurrent(
    ..._args: Parameters<SyncSnapshotRepository['saveIfCurrent']>
  ): never {
    return throwUnavailableVaultProtocolPersistenceError();
  }
  get(..._args: Parameters<VaultBootstrapRepository['get']>): never {
    return throwUnavailableVaultProtocolPersistenceError();
  }
  list(..._args: Parameters<VaultDeviceRepository['list']>): never {
    return throwUnavailableVaultProtocolPersistenceError();
  }
  revoke(...args: Parameters<VaultDeviceRepository['revoke']>): never;
  revoke(...args: Parameters<WebauthnCredentialRepository['revoke']>): never;
  revoke(
    ..._args:
      | Parameters<VaultDeviceRepository['revoke']>
      | Parameters<WebauthnCredentialRepository['revoke']>
  ): never {
    return throwUnavailableVaultProtocolPersistenceError();
  }
  rotate(..._args: Parameters<VaultRotationRepository['rotate']>): never {
    return throwUnavailableVaultProtocolPersistenceError();
  }
  enablePasskeyUnlock(
    ..._args: Parameters<VaultSecurityRepository['enablePasskeyUnlock']>
  ): never {
    return throwUnavailableVaultProtocolPersistenceError();
  }
  enableHighSecurity(
    ..._args: Parameters<VaultSecurityRepository['enableHighSecurity']>
  ): never {
    return throwUnavailableVaultProtocolPersistenceError();
  }
  disableHighSecurity(
    ..._args: Parameters<VaultSecurityRepository['disableHighSecurity']>
  ): never {
    return throwUnavailableVaultProtocolPersistenceError();
  }
  findActiveByCredentialId(
    ..._args: Parameters<
      WebauthnCredentialRepository['findActiveByCredentialId']
    >
  ): never {
    return throwUnavailableVaultProtocolPersistenceError();
  }
  listActiveByUserId(
    ..._args: Parameters<WebauthnCredentialRepository['listActiveByUserId']>
  ): never {
    return throwUnavailableVaultProtocolPersistenceError();
  }
  updateCounter(
    ..._args: Parameters<WebauthnCredentialRepository['updateCounter']>
  ): never {
    return throwUnavailableVaultProtocolPersistenceError();
  }
}
