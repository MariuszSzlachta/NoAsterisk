import { GetVaultHandler } from '@user-settings/application/queries/get-vault.handler';
import { VaultRepository } from '@user-settings/domain/ports/vault-repository';
import { Vault } from '@user-settings/domain/vault';

describe('GetVaultHandler', () => {
  afterEach(() => jest.clearAllMocks());

  it('returns vault data when found', async () => {
    const vaultRepo: jest.Mocked<VaultRepository> = {
      findByWorkspaceId: jest
        .fn()
        .mockResolvedValue(
          new Vault(
            'vault-1',
            'ws-1',
            'encrypted-blob-data',
            'hash-1',
            19,
            1,
            new Date('2026-01-01T10:00:00Z'),
            new Date('2026-01-02T12:00:00Z'),
          ),
        ),
      saveIfRevisionMatches: jest.fn(),
      deleteByWorkspaceId: jest.fn(),
    };
    const handler = new GetVaultHandler(vaultRepo);
    const result = await handler.execute({ workspaceId: 'ws-1' });

    expect(result).toEqual({
      status: 'available',
      encryptedBlob: 'encrypted-blob-data',
      byteSize: 19,
      revision: 1,
      contentHash: 'hash-1',
      createdAt: '2026-01-01T10:00:00.000Z',
      updatedAt: '2026-01-02T12:00:00.000Z',
    });
    expect(vaultRepo.findByWorkspaceId).toHaveBeenCalledWith('ws-1');
  });

  it('returns explicit empty state when vault not found', async () => {
    const vaultRepo: jest.Mocked<VaultRepository> = {
      findByWorkspaceId: jest.fn().mockResolvedValue(undefined),
      saveIfRevisionMatches: jest.fn(),
      deleteByWorkspaceId: jest.fn(),
    };
    const handler = new GetVaultHandler(vaultRepo);

    await expect(handler.execute({ workspaceId: 'ws-1' })).resolves.toEqual({
      status: 'empty',
    });
  });
});
