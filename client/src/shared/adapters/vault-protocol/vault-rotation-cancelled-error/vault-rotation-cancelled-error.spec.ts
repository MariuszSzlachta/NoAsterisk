import { describe, expect, it } from 'vitest';

import { VaultRotationCancelledError } from '#shared/adapters/vault-protocol/vault-rotation-cancelled-error';

describe('VaultRotationCancelledError', () => {
  it('identifies user-cancelled recovery backup confirmation', () => {
    const error = new VaultRotationCancelledError();

    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe('VaultRotationCancelledError');
    expect(error.message).toBe('Recovery backup confirmation was cancelled');
  });
});
