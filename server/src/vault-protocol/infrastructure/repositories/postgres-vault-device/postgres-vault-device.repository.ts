import { Inject, Injectable } from '@nestjs/common';
import { and, eq, sql } from 'drizzle-orm';
import { DRIZZLE } from '@shared/infrastructure/database/database.tokens';
import { DrizzleDatabase } from '@shared/infrastructure/database/database-providers';
import {
  vaultDevices,
  vaultKeysets,
  vaults,
} from '@shared/infrastructure/database/schema';
import type {
  VaultDeviceRepository,
  VaultDeviceSummary,
} from '@vault-protocol/domain/ports/vault-device';
import { mapDevice } from '@vault-protocol/infrastructure/repositories/postgres-vault-device/map-device/map-device';

@Injectable()
export class PostgresVaultDeviceRepository implements VaultDeviceRepository {
  constructor(@Inject(DRIZZLE) private readonly db: DrizzleDatabase) {}

  async list(
    userId: string,
    workspaceId: string,
  ): Promise<ReadonlyArray<VaultDeviceSummary>> {
    const rows = await this.db
      .select({
        deviceId: vaultDevices.deviceId,
        vaultId: vaults.id,
        keyId: vaultKeysets.keyId,
        status: vaultDevices.status,
        createdAt: vaultDevices.createdAt,
        lastSeenAt: vaultDevices.lastSeenAt,
        signingPublicKey: vaultDevices.signingPublicKey,
        revokedAt: vaultDevices.revokedAt,
      })
      .from(vaultDevices)
      .innerJoin(vaultKeysets, eq(vaultDevices.keysetId, vaultKeysets.id))
      .innerJoin(vaults, eq(vaultKeysets.vaultId, vaults.id))
      .where(
        and(
          eq(vaultDevices.userId, userId),
          eq(vaults.workspaceId, workspaceId),
        ),
      );
    return rows.map(mapDevice);
  }

  async revoke(
    userId: string,
    workspaceId: string,
    deviceId: string,
  ): Promise<void> {
    await this.db.transaction(async (transaction) => {
      const devices = await transaction
        .select({ id: vaultDevices.id, vaultId: vaults.id })
        .from(vaultDevices)
        .innerJoin(vaultKeysets, eq(vaultDevices.keysetId, vaultKeysets.id))
        .innerJoin(vaults, eq(vaultKeysets.vaultId, vaults.id))
        .where(
          and(
            eq(vaultDevices.userId, userId),
            eq(vaultDevices.deviceId, deviceId),
            eq(vaults.workspaceId, workspaceId),
          ),
        );
      const row = devices[0];
      if (row === undefined) {
        return;
      }

      await transaction.execute(
        sql`select pg_advisory_xact_lock(hashtextextended(${row.vaultId}, 0))`,
      );
      const now = new Date();
      await transaction
        .update(vaultDevices)
        .set({
          revoked: true,
          revokedAt: now,
          status: 'revoked',
          lastSeenAt: now,
        })
        .where(
          and(eq(vaultDevices.id, row.id), eq(vaultDevices.revoked, false)),
        );
    });
  }
}
