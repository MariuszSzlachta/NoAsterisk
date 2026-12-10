import { CHECKSUM_INDEX } from '#features/csv-import/model/anonymization/detectors/national-id-detector/constants/checksum-index';
import { CHECKSUM_MODULO } from '#features/csv-import/model/anonymization/detectors/national-id-detector/constants/checksum-modulo';
import { DIGIT_COUNT } from '#features/csv-import/model/anonymization/detectors/national-id-detector/constants/digit-count';
import { ID_WEIGHTS } from '#features/csv-import/model/anonymization/detectors/national-id-detector/constants/id-weights';
import { LETTER_CODE_BASE } from '#features/csv-import/model/anonymization/detectors/national-id-detector/constants/letter-code-base';
import { LETTER_COUNT } from '#features/csv-import/model/anonymization/detectors/national-id-detector/constants/letter-count';
import { RADIX } from '#features/csv-import/model/anonymization/detectors/national-id-detector/constants/radix';

export const validateNationalId = (
  letters: string,
  digits: string,
): boolean => {
  if (letters.length !== LETTER_COUNT || digits.length !== DIGIT_COUNT) {
    return false;
  }

  const values = [
    ...Array.from(letters, (ch) => ch.charCodeAt(0) - LETTER_CODE_BASE),
    ...Array.from(digits, (ch) => parseInt(ch, RADIX)),
  ];

  const sum = ID_WEIGHTS.reduce((weightedSum, weight, index) => {
    if (index === CHECKSUM_INDEX) {
      return weightedSum;
    }

    const value = values[index];
    if (value === undefined) {
      return weightedSum;
    }

    return weightedSum + value * weight;
  }, 0);

  const checkValue = values[CHECKSUM_INDEX];
  return checkValue !== undefined && sum % CHECKSUM_MODULO === checkValue;
};
