import { hasFiniteNumber } from '#shared/lib/record-guards/has-finite-number';
import { hasString } from '#shared/lib/record-guards/has-string';
import { isOptionalString } from '#shared/lib/record-guards/is-optional-string';
import { isStringMap } from '#shared/lib/record-guards/is-string-map';

export const recordGuards = {
  hasFiniteNumber,
  hasString,
  isOptionalString,
  isStringMap,
};
