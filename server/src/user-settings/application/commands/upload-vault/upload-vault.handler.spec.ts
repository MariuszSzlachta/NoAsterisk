import { UploadVaultHandler } from '@user-settings/application/commands/upload-vault';
import { VaultRepository } from '@user-settings/domain/ports/vault-repository';
import { Vault } from '@user-settings/domain/vault';

describe('UploadVaultHandler', () => {
  const vaultRepo: jest.Mocked<VaultRepository> = {
    findByWorkspaceId: jest.fn<
      ReturnType<VaultRepository['findByWorkspaceId']>,
      Parameters<VaultRepository['findByWorkspaceId']>
    >(),
    saveIfRevisionMatches: jest.fn<
      ReturnType<VaultRepository['saveIfRevisionMatches']>,
      Parameters<VaultRepository['saveIfRevisionMatches']>
    >(),
    deleteByWorkspaceId: jest.fn<
      ReturnType<VaultRepository['deleteByWorkspaceId']>,
      Parameters<VaultRepository['deleteByWorkspaceId']>
    >(),
  };
  const handler = new UploadVaultHandler(vaultRepo);

  beforeEach(() => {
    jest.clearAllMocks();
    vaultRepo.findByWorkspaceId.mockResolvedValue(undefined);
    vaultRepo.saveIfRevisionMatches.mockImplementation(
      async (vault: Vault) => ({
        status: 'saved',
        vault,
      }),
    );
  });

  afterEach(() => jest.clearAllMocks());

  it('creates new vault when none exists', async () => {
    const result = await handler.execute({
      workspaceId: 'ws-1',
      encryptedBlob: 'encrypted-data',
      baseRevision: 0,
    });

    expect(result.updatedAt).toBeDefined();
    expect(vaultRepo.saveIfRevisionMatches).toHaveBeenCalled();
  });

  it('updates existing vault', async () => {
    const existingVault = new Vault(
      'vault-1',
      'ws-1',
      'old-data',
      'old-hash',
      8,
      1,
      new Date('2026-01-01'),
      new Date('2026-01-01'),
    );
    vaultRepo.findByWorkspaceId.mockResolvedValue(existingVault);

    const result = await handler.execute({
      workspaceId: 'ws-1',
      encryptedBlob: 'new-data',
      baseRevision: 1,
    });

    expect(result.updatedAt).toBeDefined();
    expect(vaultRepo.saveIfRevisionMatches).toHaveBeenCalled();
  });

  it('rejects a stale revision', async () => {
    vaultRepo.saveIfRevisionMatches.mockResolvedValue({ status: 'conflict' });

    await expect(
      handler.execute({
        workspaceId: 'ws-1',
        encryptedBlob: 'new-data',
        baseRevision: 1,
      }),
    ).rejects.toThrow('Vault revision conflict');
  });
});
