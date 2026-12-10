import { randomBytes } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { parseJsonValue } from '@shared/application/parse-json-value';
import type { VaultBootstrap } from '@vault-protocol/domain/ports/vault-bootstrap';
import type {
  EnrollmentPreparation,
  VaultEnrollmentConfirmation,
  VaultEnrollmentRequest,
} from '@vault-protocol/domain/ports/vault-enrollment';
import { trustedDeviceProof } from '@vault-protocol/infrastructure/verify-trusted-device-proof';
import { deviceKey } from '@vault-protocol/infrastructure/in-memory-vault-protocol-state/device-key';
import { inMemoryVaultProtocolStateConstants } from '@vault-protocol/infrastructure/in-memory-vault-protocol-state/in-memory-vault-protocol-state-constants';
import { getOldDeviceId } from '@vault-protocol/infrastructure/in-memory-vault-protocol-state/get-old-device-id';
import type {
  DeviceState,
  PendingEnrollment,
  WorkspaceVaultState,
} from '@vault-protocol/infrastructure/in-memory-vault-protocol-state/types';

@Injectable()
export class InMemoryVaultProtocolState {
  private readonly pending = new Map<string, PendingEnrollment>();
  private readonly completed = new Map<string, DeviceState>();
  private readonly workspaceVaults = new Map<string, WorkspaceVaultState>();

  prepare(
    userId: string,
    workspaceId: string,
    deviceId: string,
    vaultId: string | undefined,
  ): EnrollmentPreparation {
    if (vaultId === undefined && this.workspaceVaults.has(workspaceId)) {
      throw new Error('Vault already exists in workspace');
    }

    const challenge = randomBytes(32).toString('base64url');
    const expiresAt = Date.now() + inMemoryVaultProtocolStateConstants.ttlMs;
    const serverShare = new Uint8Array(randomBytes(32));
    this.pending.set(challenge, {
      userId,
      workspaceId,
      deviceId,
      vaultId,
      serverShare,
      expiresAt,
    });
    return {
      challenge,
      serverShare: serverShare.slice(),
      expiresAt: new Date(expiresAt).toISOString(),
    };
  }

  async finalize(request: VaultEnrollmentRequest): Promise<void> {
    const pending = this.pending.get(request.challenge);
    this.pending.delete(request.challenge);
    if (
      pending === undefined ||
      pending.expiresAt < Date.now() ||
      pending.userId !== request.userId ||
      pending.workspaceId !== request.workspaceId ||
      pending.deviceId !== request.deviceId ||
      (pending.vaultId !== undefined && pending.vaultId !== request.vaultId)
    ) {
      throw new Error('Invalid enrollment challenge');
    }

    const existingVault = this.workspaceVaults.get(request.workspaceId);
    if (
      existingVault !== undefined &&
      (existingVault.vaultId !== request.vaultId ||
        existingVault.keyId !== request.keyId)
    ) {
      throw new Error('Vault key context mismatch');
    }

    if (existingVault !== undefined) {
      if (request.trustedDeviceProof === undefined) {
        throw new Error('Trusted-device approval required');
      }

      const proof = parseJsonValue(request.trustedDeviceProof);
      if (proof === undefined) {
        throw new Error('Invalid trusted-device approval');
      }

      const oldDeviceId = getOldDeviceId(proof);
      if (oldDeviceId === undefined) {
        throw new Error('Invalid trusted-device approval');
      }

      const approver = [...this.completed.values()].find(
        (device) =>
          device.userId === request.userId &&
          device.workspaceId === request.workspaceId &&
          device.vaultId === request.vaultId &&
          device.keyId === request.keyId &&
          device.deviceId === oldDeviceId &&
          device.status === 'active',
      );
      if (
        approver === undefined ||
        oldDeviceId === request.deviceId ||
        !(await trustedDeviceProof.verify({
          proof: request.trustedDeviceProof,
          context: {
            accountId: request.userId,
            workspaceId: request.workspaceId,
            vaultId: request.vaultId,
            keyId: request.keyId,
            oldDeviceId,
            newDeviceId: request.deviceId,
          },
          expectedSigningPublicKey: approver.signingPublicKey,
        }))
      ) {
        throw new Error('Invalid trusted-device approval');
      }
    }

    if (existingVault === undefined) {
      this.workspaceVaults.set(request.workspaceId, {
        vaultId: request.vaultId,
        keyId: request.keyId,
      });
    }

    const key = deviceKey(
      request.userId,
      request.workspaceId,
      request.deviceId,
    );
    const current = this.completed.get(key);
    if (current?.status === 'active') {
      throw new Error('Vault device is already enrolled');
    }

    this.completed.set(key, {
      challenge: request.challenge,
      userId: request.userId,
      workspaceId: request.workspaceId,
      vaultId: request.vaultId,
      keyId: request.keyId,
      deviceId: request.deviceId,
      deviceEnvelope: request.deviceEnvelope,
      serverShare: pending.serverShare.slice(),
      signingPublicKey: request.signingPublicKey,
      expiresAt: pending.expiresAt,
      status: 'pending',
    });
  }

  confirm(request: VaultEnrollmentConfirmation): void {
    const key = deviceKey(
      request.userId,
      request.workspaceId,
      request.deviceId,
    );
    const device = this.completed.get(key);
    if (
      device === undefined ||
      device.status !== 'pending' ||
      device.challenge !== request.challenge ||
      device.vaultId !== request.vaultId ||
      device.keyId !== request.keyId ||
      device.expiresAt < Date.now()
    ) {
      throw new Error('Invalid enrollment confirmation');
    }

    this.completed.set(key, { ...device, status: 'active' });
  }

  getBootstrap(
    userId: string,
    workspaceId: string,
    deviceId: string,
  ): VaultBootstrap {
    const vault = this.workspaceVaults.get(workspaceId);
    if (vault === undefined) {
      return {
        status: 'empty',
        deviceId,
        protocolVersion: inMemoryVaultProtocolStateConstants.protocolVersion,
        cryptoSuite: inMemoryVaultProtocolStateConstants.cryptoSuite,
      };
    }

    const device = this.completed.get(deviceKey(userId, workspaceId, deviceId));
    if (device?.status !== 'active') {
      return {
        status: 'enrollment-required',
        vaultId: vault.vaultId,
        keyId: vault.keyId,
        deviceId,
        protocolVersion: inMemoryVaultProtocolStateConstants.protocolVersion,
        cryptoSuite: inMemoryVaultProtocolStateConstants.cryptoSuite,
      };
    }

    return {
      status: 'available',
      vaultId: device.vaultId,
      keyId: device.keyId,
      deviceId: device.deviceId,
      protocolVersion: inMemoryVaultProtocolStateConstants.protocolVersion,
      cryptoSuite: inMemoryVaultProtocolStateConstants.cryptoSuite,
      securityProfile: 'standard',
      deviceEnvelope: device.deviceEnvelope,
    };
  }

  issueServerShare(
    userId: string,
    workspaceId: string,
    deviceId: string,
  ): Uint8Array | undefined {
    const device = this.completed.get(deviceKey(userId, workspaceId, deviceId));
    if (device?.status !== 'active') {
      return undefined;
    }

    return device.serverShare.slice();
  }

  seedServerShare(userId: string, workspaceId: string, deviceId: string): void {
    const key = deviceKey(userId, workspaceId, deviceId);
    if (this.completed.has(key)) {
      return;
    }

    const serverShare = new Uint8Array(randomBytes(32));
    this.completed.set(key, {
      challenge: undefined,
      userId,
      workspaceId,
      vaultId: '',
      keyId: '',
      deviceId,
      deviceEnvelope: '',
      serverShare,
      signingPublicKey: '',
      expiresAt: Number.MAX_SAFE_INTEGER,
      status: 'active',
    });
  }
}
