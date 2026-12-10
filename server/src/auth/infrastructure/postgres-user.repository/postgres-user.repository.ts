import { Injectable, Inject } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { User } from '@auth/domain/user.entity';
import { UserRepository } from '@auth/domain/ports/user.repository';
import { DRIZZLE } from '@shared/infrastructure/database/database.tokens';
import { DrizzleDatabase } from '@shared/infrastructure/database/database-providers';
import { users } from '@shared/infrastructure/database/schema';
import { mapUserRowToDomain } from '@auth/infrastructure/persistence/map-user-row-to-domain';
import { serializeJsonValue } from '@shared/infrastructure/serialize-json-value';

@Injectable()
export class PostgresUserRepository implements UserRepository {
  constructor(@Inject(DRIZZLE) private readonly db: DrizzleDatabase) {}

  async save(user: User): Promise<User> {
    await this.db
      .insert(users)
      .values({
        id: user.id,
        email: user.email,
        passwordHash: user.passwordHash,
        role: user.role,
        workspaceId: user.workspaceId,
        createdAt: user.createdAt,
        displayName: user.displayName ?? null,
        preferences: serializeJsonValue(user.preferences),
        tokenVersion: user.tokenVersion,
        privacyPolicyVersion: user.privacyPolicyVersion ?? null,
        termsVersion: user.termsVersion ?? null,
        consentAt: user.consentAt ?? null,
      })
      .onConflictDoUpdate({
        target: users.id,
        set: {
          email: user.email,
          passwordHash: user.passwordHash,
          role: user.role,
          displayName: user.displayName ?? null,
          preferences: serializeJsonValue(user.preferences),
          tokenVersion: user.tokenVersion,
          privacyPolicyVersion: user.privacyPolicyVersion ?? null,
          termsVersion: user.termsVersion ?? null,
          consentAt: user.consentAt ?? null,
        },
      });
    return user;
  }

  async findById(id: string): Promise<User | undefined> {
    const rows = await this.db.select().from(users).where(eq(users.id, id));
    return mapUserRowToDomain(rows[0]);
  }

  async findByEmail(email: string): Promise<User | undefined> {
    const rows = await this.db
      .select()
      .from(users)
      .where(eq(users.email, email));
    return mapUserRowToDomain(rows[0]);
  }

  async findAll(): Promise<ReadonlyArray<User>> {
    const rows = await this.db.select().from(users);
    return rows
      .map((row) => mapUserRowToDomain(row))
      .filter((user): user is User => user !== undefined);
  }

  async existsByEmail(email: string): Promise<boolean> {
    const rows = await this.db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);
    return rows.length > 0;
  }

  async delete(id: string): Promise<void> {
    await this.db.delete(users).where(eq(users.id, id));
  }
}
