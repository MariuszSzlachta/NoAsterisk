import { describe, expect, it } from 'vitest';

import { opaqueSyncSnapshot } from '#shared/adapters/vault-protocol/opaque-sync-snapshot/opaque-sync-snapshot';

describe('opaqueSyncSnapshot', () => {
  it('exposes a frozen API for creating and opening snapshot transports', () => {
    expect(Object.isFrozen(opaqueSyncSnapshot)).toBe(true);
    expect(Object.keys(opaqueSyncSnapshot)).toEqual([
      'create',
      'open',
      'openEnvelope',
    ]);
  });
});
