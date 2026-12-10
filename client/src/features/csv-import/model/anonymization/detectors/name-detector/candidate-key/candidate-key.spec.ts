import { describe, expect, it } from 'vitest';

import { candidateKey } from '#features/csv-import/model/anonymization/detectors/name-detector/candidate-key';

describe('candidateKey', () => {
  it('combines the candidate position and length', () => {
    expect(candidateKey({ original: 'sample', index: 4 })).toBe('4:6');
  });

  it('distinguishes candidates with the same length at different positions', () => {
    const firstKey = candidateKey({ original: 'sample', index: 4 });
    const secondKey = candidateKey({ original: 'sample', index: 9 });

    expect(firstKey).not.toBe(secondKey);
  });
});
