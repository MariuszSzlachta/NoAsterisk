import type { VaultV2RotationJournal } from '#shared/adapters/persistence/dexie/vault-v2-database';
import { createRotationRecordContext } from '#shared/adapters/persistence/dexie/vault-v2-repository/create-rotation-record-context';
import { encryptRotationVmk } from '#shared/adapters/persistence/dexie/vault-v2-repository/encrypt-rotation-vmk';
import { isJsonRecord } from '#shared/adapters/persistence/dexie/vault-v2-repository/is-json-record';
import type { RotateVaultRecordsInput } from '#shared/adapters/persistence/dexie/vault-v2-repository/rotate-vault-records/rotate-records/rotate-records/types';
import { vaultProtocol } from '#shared/adapters/vault-protocol/vault-protocol';
import { omitProperty } from '#shared/lib/omit-property';
import { parseJsonValue } from '#shared/lib/parse-json-value';

export const rotateRecords = async (
  input: RotateVaultRecordsInput,
): Promise<void> => {
  if (!input.isSessionActive()) {
    throw new Error('Vault session is locked');
  }

  const pendingRotation: VaultV2RotationJournal | undefined =
    input.pendingRotation === undefined
      ? undefined
      : {
          currentKeyId: input.currentContext.keyId,
          nextKeyId: input.nextContext.keyId,
          idempotencyKey: input.pendingRotation.idempotencyKey,
          envelopePurpose: input.pendingRotation.envelopePurpose,
          envelope: input.pendingRotation.envelope,
          recoveryBackupConfirmed:
            input.pendingRotation.recoveryBackupConfirmed,
          ...(input.pendingRotation.passkeyEnvelope === undefined
            ? {}
            : { passkeyEnvelope: input.pendingRotation.passkeyEnvelope }),
          ...(input.pendingRotation.transcript === undefined
            ? {}
            : { transcript: input.pendingRotation.transcript }),
          currentVmkEnvelope: await encryptRotationVmk(
            input.pendingRotation.nextVmk,
            input.currentContext,
            input.currentKey,
          ),
          nextVmkEnvelope: await encryptRotationVmk(
            input.pendingRotation.nextVmk,
            input.nextContext,
            input.nextKey,
          ),
        };
  const stored = await input.database.records.toArray();
  const nextRecords = await Promise.all(
    stored.map(async (record) => {
      const plaintext = await vaultProtocol.decryptRecord(
        { header: record.header, ciphertext: record.ciphertext },
        createRotationRecordContext(
          input.currentContext,
          record.collection,
          record.id,
        ),
        input.currentKey,
      );
      const parsed = parseJsonValue(plaintext);
      if (!isJsonRecord(parsed)) {
        throw new Error('Vault record validation failed');
      }

      const encrypted = await vaultProtocol.encryptRecord(
        plaintext,
        createRotationRecordContext(
          input.nextContext,
          record.collection,
          record.id,
        ),
        input.nextKey,
      );
      return {
        id: record.id,
        collection: record.collection,
        header: encrypted.header,
        ciphertext: encrypted.ciphertext,
        updatedAt: Date.now(),
      };
    }),
  );
  if (!input.isSessionActive()) {
    throw new Error('Vault session is locked');
  }

  const sentinel = await vaultProtocol.createSentinel(
    {
      accountId: input.nextContext.accountId,
      workspaceId: input.nextContext.workspaceId,
      vaultId: input.nextContext.vaultId,
      keyId: input.nextContext.keyId,
    },
    input.nextCheckKey,
  );
  if (!input.isSessionActive()) {
    throw new Error('Vault session is locked');
  }

  await input.database.transaction(
    'rw',
    input.database.records,
    input.database.metadata,
    async () => {
      if (!input.isSessionActive()) {
        throw new Error('Vault session is locked');
      }

      const metadata = await input.database.metadata.get('vault');
      if (metadata === undefined) {
        throw new Error('Vault metadata is missing');
      }

      const withoutLocalShare = omitProperty(metadata, 'localShare');
      await input.database.records.clear();
      await input.database.records.bulkPut(nextRecords);
      await input.database.metadata.put({
        ...withoutLocalShare,
        ...(input.nextLocalShare === null
          ? {}
          : { localShare: input.nextLocalShare }),
        accountId: input.nextContext.accountId,
        workspaceId: input.nextContext.workspaceId,
        vaultId: input.nextContext.vaultId,
        keyId: input.nextContext.keyId,
        deviceId: input.nextContext.deviceId,
        sentinel,
        ...(pendingRotation === undefined ? {} : { pendingRotation }),
      });
    },
  );
};
