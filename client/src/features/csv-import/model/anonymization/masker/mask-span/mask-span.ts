import { MASK_STRATEGIES } from '#features/csv-import/model/anonymization/masker/mask-strategies';
import type { DetectionSpan } from '#features/csv-import/model/anonymization/types/detection-span';

export const maskSpan = (span: DetectionSpan): string => {
  const strategy = MASK_STRATEGIES[span.type];
  return strategy(span.original);
};
