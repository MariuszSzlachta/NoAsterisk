import { ADDRESS_PREFIX_PATTERN } from '#features/csv-import/model/anonymization/masker/mask-address-pattern';
import type { MaskFn } from '#features/csv-import/model/anonymization/masker/mask-fn';

export const maskAddress: MaskFn = (s) => {
  const prefix = s.match(ADDRESS_PREFIX_PATTERN);
  return prefix ? `${prefix[0]} •••` : '••• •••';
};
