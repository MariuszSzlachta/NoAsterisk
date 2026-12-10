import { ROW_STATUS_CLASSES } from '#features/csv-import/ui/hooks/useAnonymizationGrid/row-status-classes';
import type { AnonymizationGridRow } from '#features/csv-import/ui/hooks/useAnonymizationGrid/types';

export const getRowClass = (row: AnonymizationGridRow): string | undefined =>
  ROW_STATUS_CLASSES[row.anonymizationStatus];
