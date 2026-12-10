import { describe, expect, it } from 'vitest';

import { LEGACY_CUTOVER_CONFIG } from '#shared/adapters/persistence/cutover/constants/legacy-cutover-config/legacy-cutover-config';

describe('LEGACY_CUTOVER_CONFIG', () => {
  it('protects vault device and sync metadata storage from legacy cleanup', () => {
    expect(LEGACY_CUTOVER_CONFIG.protectedStorageKeys).toContain(
      'budgetflow:vault-v2:device-id',
    );
    expect(LEGACY_CUTOVER_CONFIG.protectedStorageKeyPrefixes).toEqual(
      expect.arrayContaining([
        'budget-sync-metadata:',
        'budgetflow-v2-cutover-marker:',
      ]),
    );
  });
});
