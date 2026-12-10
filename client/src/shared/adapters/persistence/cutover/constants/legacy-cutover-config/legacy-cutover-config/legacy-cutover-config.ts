import type { LegacyCutoverConfig } from '#shared/adapters/persistence/cutover/constants/legacy-cutover-config/legacy-cutover-config/types';

export const LEGACY_CUTOVER_CONFIG: LegacyCutoverConfig = Object.freeze({
  markerKeyPrefix: 'budgetflow-v2-cutover-marker',
  marker: 'v2-reset-complete',
  v2DatabaseNamePrefix: 'budgetflow-encrypted-financial-data:',
  protectedStorageKeyPrefixes: [
    'budget-sync-metadata:',
    'budgetflow-v2-cutover-marker:',
  ],
  protectedStorageKeys: ['budgetflow:vault-v2:device-id'],
});
