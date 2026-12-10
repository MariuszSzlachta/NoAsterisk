import { GenerateCodeHandler } from '@invite-codes/application/commands/generate-code';
import { InMemoryInviteCodeRepository } from '@invite-codes/infrastructure/in-memory-invite-code';

describe('GenerateCodeHandler', () => {
  it('creates and saves a new invite code', async () => {
    const repository = new InMemoryInviteCodeRepository();
    const handler = new GenerateCodeHandler(repository);

    const result = await handler.execute({ createdBy: 'admin-1' });

    expect(result.code).toHaveLength(8);
    expect(result.status).toBe('Available');
    expect(result.usedBy).toBeNull();
    await expect(repository.findById(result.id)).resolves.toMatchObject({
      code: result.code,
    });
  });

  it('sets the requested expiry', async () => {
    const handler = new GenerateCodeHandler(new InMemoryInviteCodeRepository());

    const result = await handler.execute({
      createdBy: 'admin-1',
      expiresAt: '2030-01-01T00:00:00.000Z',
    });

    expect(result.expiresAt).toBe('2030-01-01T00:00:00.000Z');
  });
});
