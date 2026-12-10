import { LEGACY_CUTOVER_CONFIG } from '#shared/adapters/persistence/cutover/constants/legacy-cutover-config';

export const getMarkerKey = (scope: string): string =>
  `${LEGACY_CUTOVER_CONFIG.markerKeyPrefix}:${scope}`;
