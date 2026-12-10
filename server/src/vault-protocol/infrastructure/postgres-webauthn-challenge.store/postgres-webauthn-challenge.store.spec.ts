import { Test } from '@nestjs/testing';
import { DRIZZLE } from '@shared/infrastructure/database/database.tokens';
import { webauthnChallenges } from '@shared/infrastructure/database/schema';
import { PostgresWebauthnChallengeStore } from '@vault-protocol/infrastructure/postgres-webauthn-challenge.store';

describe('PostgresWebauthnChallengeStore', () => {
  const input: Parameters<PostgresWebauthnChallengeStore['create']>[0] = {
    userId: 'user-1',
    vaultId: 'vault-1',
    deviceId: 'device-1',
    type: 'authentication',
  };

  it('creates a short-lived challenge with its complete scope', async () => {
    const values = jest.fn().mockResolvedValue(undefined);
    const insert = jest.fn(() => ({ values }));
    const module = await Test.createTestingModule({
      providers: [
        PostgresWebauthnChallengeStore,
        { provide: DRIZZLE, useValue: { insert } },
      ],
    }).compile();
    const store = module.get(PostgresWebauthnChallengeStore);

    const record = await store.create(input);

    expect(insert).toHaveBeenCalledWith(webauthnChallenges);
    expect(values).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: input.userId,
        vaultId: input.vaultId,
        deviceId: input.deviceId,
        type: input.type,
        challenge: record.challenge,
        expiresAt: new Date(record.expiresAt),
      }),
    );
    expect(record.challenge).toHaveLength(43);
    expect(record.userId).toBe(input.userId);
    expect(record.vaultId).toBe(input.vaultId);
    expect(record.deviceId).toBe(input.deviceId);
    expect(record.type).toBe(input.type);
    expect(record.expiresAt).toBeGreaterThan(Date.now());
    await module.close();
  });

  it('consumes an unexpired challenge and maps its persisted scope', async () => {
    const expiresAt = new Date(Date.now() + 30_000);
    const row = {
      challenge: 'challenge-value',
      userId: input.userId,
      vaultId: input.vaultId,
      deviceId: input.deviceId,
      type: input.type,
      expiresAt,
    };
    const returning = jest.fn().mockResolvedValue([row]);
    const where = jest.fn(() => ({ returning }));
    const set = jest.fn(() => ({ where }));
    const update = jest.fn(() => ({ set }));
    const module = await Test.createTestingModule({
      providers: [
        PostgresWebauthnChallengeStore,
        { provide: DRIZZLE, useValue: { update } },
      ],
    }).compile();
    const store = module.get(PostgresWebauthnChallengeStore);

    await expect(store.consume(row.challenge, input)).resolves.toEqual({
      ...input,
      challenge: row.challenge,
      expiresAt: expiresAt.getTime(),
    });
    expect(update).toHaveBeenCalledWith(webauthnChallenges);
    expect(set).toHaveBeenCalledTimes(1);
    expect(where).toHaveBeenCalledTimes(1);
    await module.close();
  });

  it('rejects a challenge when no unconsumed row matches', async () => {
    const returning = jest.fn().mockResolvedValue([]);
    const where = jest.fn(() => ({ returning }));
    const set = jest.fn(() => ({ where }));
    const update = jest.fn(() => ({ set }));
    const module = await Test.createTestingModule({
      providers: [
        PostgresWebauthnChallengeStore,
        { provide: DRIZZLE, useValue: { update } },
      ],
    }).compile();
    const store = module.get(PostgresWebauthnChallengeStore);

    await expect(store.consume('missing', input)).rejects.toThrow(
      new Error('Invalid WebAuthn challenge'),
    );
    await module.close();
  });

  it('rejects a persisted challenge with an unsupported type', async () => {
    const returning = jest.fn().mockResolvedValue([
      {
        challenge: 'challenge-value',
        userId: input.userId,
        vaultId: input.vaultId,
        deviceId: input.deviceId,
        type: 'unsupported',
        expiresAt: new Date(Date.now() + 30_000),
      },
    ]);
    const where = jest.fn(() => ({ returning }));
    const set = jest.fn(() => ({ where }));
    const update = jest.fn(() => ({ set }));
    const module = await Test.createTestingModule({
      providers: [
        PostgresWebauthnChallengeStore,
        { provide: DRIZZLE, useValue: { update } },
      ],
    }).compile();
    const store = module.get(PostgresWebauthnChallengeStore);

    await expect(store.consume('challenge-value', input)).rejects.toThrow(
      new Error('Invalid WebAuthn challenge'),
    );
    await module.close();
  });
});
