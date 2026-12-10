import { describe, expect, it } from 'vitest';

import { requiresVaultCheckpoint } from '#features/user-settings/model/requires-vault-checkpoint';

describe('requiresVaultCheckpoint', () => {
  it('requires a checkpoint for a revision gap or missing high-water hash', () => {
    expect(requiresVaultCheckpoint(5, 3, 'hash')).toBe(true);
    expect(requiresVaultCheckpoint(3, 3)).toBe(true);
    expect(requiresVaultCheckpoint(3, 3, 'hash')).toBe(false);
  });

  it('does not request a checkpoint without an observed revision', () => {
    expect(requiresVaultCheckpoint(5)).toBe(false);
    expect(requiresVaultCheckpoint(5, 0, 'hash')).toBe(false);
  });
});
