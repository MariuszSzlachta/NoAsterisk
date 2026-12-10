import { describe, expect, it } from 'vitest';

import { isValidSyncEnvelopeHash } from '#shared/adapters/persistence/sync-metadata/is-valid-envelope-hash';

describe('isValidSyncEnvelopeHash', () => {
  it('accepts non-empty hash strings only', () => {
    expect(isValidSyncEnvelopeHash('sha256:abc')).toBe(true);
    expect(isValidSyncEnvelopeHash('')).toBe(false);
    expect(isValidSyncEnvelopeHash(12)).toBe(false);
  });
});
