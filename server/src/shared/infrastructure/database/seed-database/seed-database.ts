import { Logger } from '@nestjs/common';
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { randomUUID } from 'crypto';
import * as bcrypt from 'bcrypt';
import * as schema from '@shared/infrastructure/database/schema';
import { BCRYPT_ROUNDS } from '@shared/infrastructure/database/seed-password-hashing-policy';

export const runSeedDatabase = async (): Promise<void> => {
  const adminEmail = process.env.SEED_ADMIN_EMAIL;
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (!adminEmail || !adminPassword) {
    Logger.error(
      'ERROR: SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD env vars are required.',
    );
    process.exit(1);
  }

  if (process.env.NODE_ENV === 'production') {
    Logger.error('ERROR: Seeding is disabled in production environment.');
    process.exit(1);
  }

  const pool = new Pool({
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 5432),
    database: process.env.DB_NAME ?? 'budget',
    user: process.env.DB_USER ?? 'budget_app',
    password: process.env.DB_PASSWORD ?? '',
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: true } : false,
  });
  const db = drizzle(pool, { schema });
  const existing = await db
    .select()
    .from(schema.users)
    .where((await import('drizzle-orm')).eq(schema.users.email, adminEmail));

  if (existing.length > 0) {
    Logger.log(`Admin user already exists: ${adminEmail}`);
    await pool.end();
    return;
  }

  const workspaceId = randomUUID();
  const userId = randomUUID();
  const permissionId = randomUUID();
  const passwordHash = await bcrypt.hash(adminPassword, BCRYPT_ROUNDS);
  const now = new Date();
  await db.insert(schema.workspaces).values({
    id: workspaceId,
    name: 'Admin Workspace',
    createdAt: now,
  });
  await db.insert(schema.users).values({
    id: userId,
    email: adminEmail,
    passwordHash,
    role: 'Superuser',
    workspaceId,
    createdAt: now,
    preferences: {
      currency: 'PLN',
      dateFormat: 'DD.MM.YYYY',
      language: 'pl',
      theme: 'dark',
      homePage: 'dashboard',
    },
  });
  await db.insert(schema.permissions).values({
    id: permissionId,
    userId,
    resourceType: 'workspace',
    resourceId: workspaceId,
    actions: ['read', 'write', 'delete', 'admin'],
    createdAt: now,
  });

  Logger.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  Logger.log('  Admin user seeded successfully');
  Logger.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  Logger.log(`  Email:     ${adminEmail}`);
  Logger.log('  Role:      Superuser');
  Logger.log(`  Workspace: ${workspaceId}`);
  Logger.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  await pool.end();
};
