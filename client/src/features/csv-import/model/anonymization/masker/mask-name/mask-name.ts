import { NAME_MAX_BULLET_LENGTH } from '#features/csv-import/model/anonymization/masker/constants/name-max-bullet-length';
import type { MaskFn } from '#features/csv-import/model/anonymization/masker/mask-fn';
import { MASK_NAME_PART_SEPARATOR_PATTERN } from '#features/csv-import/model/anonymization/masker/mask-name-part-separator-pattern';

export const maskName: MaskFn = (s) =>
  s
    .split(MASK_NAME_PART_SEPARATOR_PATTERN)
    .filter((p) => p.length > 0)
    .map(
      (p) =>
        `${p.charAt(0)}${'•'.repeat(Math.min(p.length - 1, NAME_MAX_BULLET_LENGTH))}`,
    )
    .join(' ');
