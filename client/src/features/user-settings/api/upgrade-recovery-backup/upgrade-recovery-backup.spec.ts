import 'fake-indexeddb/auto';

import { afterEach, describe, expect, it, vi } from 'vitest';

import { upgradeRecoveryBackup } from '#features/user-settings/api/upgrade-recovery-backup';
import { encryptedPersistence } from '#shared/adapters/persistence';
import {
  BudgetDatabase,
  getAccountDatabaseName,
  VaultV2Database,
} from '#shared/adapters/persistence/dexie';
import { deviceSigningKey } from '#shared/adapters/vault-protocol/device-signing-key';
import { verifyRecoveryMessage } from '#shared/adapters/vault-protocol/recovery-authority';
import { decodeRecoveryBackup } from '#shared/adapters/vault-protocol/recovery-backup';
import { encodeRecoveryRegistration } from '#shared/adapters/vault-protocol/recovery-registration/encode';
import { recoveryRegistrationSchema } from '#shared/adapters/vault-protocol/recovery-registration/schema';
import { buildRecoveryRegistrationIntent } from '#shared/adapters/vault-protocol/recovery-registration/testing/build-intent';
import { vaultProtocol } from '#shared/adapters/vault-protocol/vault-protocol';
import { apiClient } from '#shared/api';
import { vaultDeviceId } from '#shared/api/vault-protocol/device-id';
import { buildVaultBootstrapMetadata } from '#shared/api/vault-protocol/get-vault-bootstrap/testing/build-vault-bootstrap-metadata';

afterEach(() => vi.restoreAllMocks());
describe('upgradeRecoveryBackup', () => {
  it.each([
    {
      outcome: 'success',
      expectedPostCalls: 2,
      assertOutcome: (operation: ReturnType<typeof upgradeRecoveryBackup>) =>
        expect(operation).resolves.toBe('registered'),
    },
    {
      outcome: 'cancel',
      expectedPostCalls: 0,
      assertOutcome: (operation: ReturnType<typeof upgradeRecoveryBackup>) =>
        expect(operation).resolves.toBe('cancelled'),
    },
    {
      outcome: 'lock',
      expectedPostCalls: 0,
      assertOutcome: (operation: ReturnType<typeof upgradeRecoveryBackup>) =>
        expect(operation).rejects.toThrow('Vault operation session changed'),
    },
    {
      outcome: 'wrong-signer',
      expectedPostCalls: 1,
      assertOutcome: (operation: ReturnType<typeof upgradeRecoveryBackup>) =>
        expect(operation).rejects.toThrow(
          'Recovery registration signing authority mismatch',
        ),
    },
    {
      outcome: 'readback-mismatch',
      expectedPostCalls: 2,
      assertOutcome: (operation: ReturnType<typeof upgradeRecoveryBackup>) =>
        expect(operation).rejects.toThrow(
          'Recovery registration confirmation unavailable',
        ),
    },
  ])(
    'should preserve VMK and register only after backup confirmation; outcome=%s',
    async ({ outcome, expectedPostCalls, assertOutcome }) => {
      const context = {
        accountId: `test-${crypto.randomUUID()}`,
        workspaceId: crypto.randomUUID(),
        vaultId: crypto.randomUUID(),
        keyId: crypto.randomUUID(),
        deviceId: vaultDeviceId.get(),
      };
      encryptedPersistence.setAccountContext(
        context.accountId,
        context.workspaceId,
      );
      const vmk = vaultProtocol.generateVmk();
      try {
        await encryptedPersistence.unlockWithVaultKeys(
          {
            ...(await vaultProtocol.deriveKeys(vmk, context)),
            vmk,
            requiresRemoteRestore: false,
          },
          context,
        );
        const material = encryptedPersistence.getVaultTransferMaterial(context);
        const signingPublicJwk = await deviceSigningKey.exportPublicJwk(
          material.signingPublicKey,
        );
        const signingPublicKey = JSON.stringify(signingPublicJwk);
        material.vmk.fill(0);
        const foreign = await deviceSigningKey.generate();
        const get = vi.spyOn(apiClient, 'get').mockResolvedValue(
          buildVaultBootstrapMetadata({
            vaultId: context.vaultId,
            keyId: context.keyId,
            deviceId: context.deviceId,
          }),
        );
        const post = vi
          .spyOn(apiClient, 'post')
          .mockImplementation(async (path, body) => {
            expect(outcome).not.toBe('cancel');
            if (!('vaultId' in body)) {
              throw new Error('Expected public request');
            }

            expect(JSON.stringify(body)).not.toContain('BF2:');
            expect(JSON.stringify(body)).not.toContain('recoverySeed');
            if (path.endsWith('/prepare')) {
              if (
                !('recoveryPublicKey' in body) ||
                typeof body.recoveryPublicKey !== 'string'
              ) {
                throw new Error('Expected public authority');
              }

              return {
                ...buildRecoveryRegistrationIntent({
                  ...context,
                  recoveryPublicKey: body.recoveryPublicKey,
                  signingPublicKey:
                    outcome === 'wrong-signer'
                      ? JSON.stringify(
                          await deviceSigningKey.exportPublicJwk(
                            foreign.publicKey,
                          ),
                        )
                      : signingPublicKey,
                }),
              };
            }

            if (
              !('challenge' in body) ||
              typeof body.challenge !== 'string' ||
              !('deviceSignature' in body) ||
              typeof body.deviceSignature !== 'string' ||
              !('recoverySignature' in body) ||
              typeof body.recoverySignature !== 'string'
            ) {
              throw new Error('Expected complete proof');
            }

            const deviceSignature = body.deviceSignature;
            const recoverySignature = body.recoverySignature;
            const prepareResult = post.mock.results[0];
            if (
              prepareResult === undefined ||
              prepareResult.type !== 'return'
            ) {
              throw new Error('Missing prepared intent result');
            }

            const prepared = recoveryRegistrationSchema.parse(
              await prepareResult.value,
            );

            const intent = buildRecoveryRegistrationIntent({
              ...context,
              challenge: body.challenge,
              recoveryPublicKey: prepared.recoveryPublicKey,
              signingPublicKey,
            });
            const message = encodeRecoveryRegistration({
              ...intent,
              expiresAt: prepared.expiresAt,
            });
            const recoverySignatureIsValid = verifyRecoveryMessage(
              Uint8Array.from(
                {
                  length: prepared.recoveryPublicKey.length / 2,
                },
                (_, index) =>
                  Number.parseInt(
                    prepared.recoveryPublicKey.slice(index * 2, index * 2 + 2),
                    16,
                  ),
              ),
              message,
              Uint8Array.from({ length: 64 }, (_, index) =>
                Number.parseInt(
                  recoverySignature.slice(index * 2, index * 2 + 2),
                  16,
                ),
              ),
            );
            const deviceSignatureIsValid = await crypto.subtle.verify(
              { name: 'ECDSA', hash: 'SHA-256' },
              await deviceSigningKey.importPublicJwk(signingPublicJwk),
              Uint8Array.from({ length: 64 }, (_, index) =>
                Number.parseInt(
                  deviceSignature.slice(index * 2, index * 2 + 2),
                  16,
                ),
              ),
              message,
            );
            expect({
              recoverySignatureIsValid,
              deviceSignatureIsValid,
            }).toEqual({
              recoverySignatureIsValid: true,
              deviceSignatureIsValid: true,
            });

            get.mockResolvedValue(
              buildVaultBootstrapMetadata({
                vaultId: context.vaultId,
                keyId: context.keyId,
                deviceId: context.deviceId,
                recoveryPublicKey:
                  outcome === 'readback-mismatch'
                    ? '0'.repeat(64)
                    : prepared.recoveryPublicKey,
              }),
            );
            return undefined;
          });
        const operation = upgradeRecoveryBackup(
          async (code) => {
            expect(post).not.toHaveBeenCalled();
            const backup = await decodeRecoveryBackup(code);
            try {
              expect(backup.vmk).toEqual(vmk);
              expect(backup.recoverySeed).not.toEqual(vmk);
            } finally {
              backup.vmk.fill(0);
              backup.recoverySeed.fill(0);
            }
            if (outcome === 'lock') {
              encryptedPersistence.lock();
            }

            return outcome !== 'cancel';
          },
          () => {},
        );
        await assertOutcome(operation);
        expect(post).toHaveBeenCalledTimes(expectedPostCalls);
      } finally {
        encryptedPersistence.lock();
        vmk.fill(0);
        await new VaultV2Database(
          context.accountId,
          context.workspaceId,
          context.vaultId,
        ).delete();
        await new BudgetDatabase(
          getAccountDatabaseName(context.accountId, context.workspaceId),
        ).delete();
      }
    },
  );
});
