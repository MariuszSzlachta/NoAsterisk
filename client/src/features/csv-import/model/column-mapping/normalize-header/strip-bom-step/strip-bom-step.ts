import { STRIP_BOM_PATTERN } from '#features/csv-import/model/column-mapping/normalize-header/patterns/strip-bom';
import type { NormalizeStep } from '#features/csv-import/model/column-mapping/normalize-step';

export const stripBom: NormalizeStep = (s) => s.replace(STRIP_BOM_PATTERN, '');
