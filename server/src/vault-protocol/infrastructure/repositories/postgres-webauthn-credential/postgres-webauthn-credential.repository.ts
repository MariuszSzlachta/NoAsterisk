import { Inject, Injectable } from '@nestjs/common';
import { and, eq, isNull } from 'drizzle-orm';
import { randomUUID } from 'node:crypto';
import { DRIZZLE } from '@shared/infrastructure/database/database.tokens';
import type { DrizzleDatabase } from '@shared/infrastructure/database/database-providers';
import { webauthnCredentials } from '@shared/infrastructure/database/schema';
import type {
  CreateWebauthnCredential,
  StoredWebauthnCredential,
  WebauthnCredentialRepository,
} from '@vault-protocol/domain/ports/webauthn-credential.repository';

import { encodeWebauthnPublicKey } from '@vault-protocol/infrastructure/repositories/postgres-webauthn-credential/encode-webauthn-public-key/encode-webauthn-public-key';
import { mapWebauthnCredential } from '@vault-protocol/infrastructure/repositories/postgres-webauthn-credential/map-webauthn-credential/map-webauthn-credential';

@Injectable()
export class PostgresWebauthnCredentialRepository implements WebauthnCredentialRepository {
  constructor(@Inject(DRIZZLE) private readonly db: DrizzleDatabase) {}

  async create(input: CreateWebauthnCredential): Promise<void> {
    await this.db.insert(webauthnCredentials).values({
      id: randomUUID(),
      userId: input.userId,
      credentialId: input.credentialId,
      publicKey: encodeWebauthnPublicKey(input.publicKey),
      counter: String(input.counter),
      transports: input.transports.join(','),
      supportsPrf: input.supportsPrf ? 1 : 0,
      credentialDeviceType: input.credentialDeviceType,
      credentialBackedUp: input.credentialBackedUp === true ? 1 : 0,
      createdAt: new Date(),
      lastUsedAt: null,
      revokedAt: null,
    });
  }

  async findActiveByCredentialId(
    credentialId: string,
  ): Promise<StoredWebauthnCredential | undefined> {
    const rows = await this.db
      .select()
      .from(webauthnCredentials)
      .where(
        and(
          eq(webauthnCredentials.credentialId, credentialId),
          isNull(webauthnCredentials.revokedAt),
        ),
      );
    return rows[0] === undefined ? undefined : mapWebauthnCredential(rows[0]);
  }

  async listActiveByUserId(
    userId: string,
  ): Promise<ReadonlyArray<StoredWebauthnCredential>> {
    const rows = await this.db
      .select()
      .from(webauthnCredentials)
      .where(
        and(
          eq(webauthnCredentials.userId, userId),
          isNull(webauthnCredentials.revokedAt),
        ),
      );
    return rows.map(mapWebauthnCredential);
  }

  async updateCounter(credentialId: string, counter: number): Promise<void> {
    await this.db
      .update(webauthnCredentials)
      .set({
        counter: String(counter),
        lastUsedAt: new Date(),
      })
      .where(eq(webauthnCredentials.credentialId, credentialId));
  }

  async revoke(userId: string, credentialId: string): Promise<void> {
    await this.db
      .update(webauthnCredentials)
      .set({ revokedAt: new Date() })
      .where(
        and(
          eq(webauthnCredentials.userId, userId),
          eq(webauthnCredentials.credentialId, credentialId),
        ),
      );
  }
}
