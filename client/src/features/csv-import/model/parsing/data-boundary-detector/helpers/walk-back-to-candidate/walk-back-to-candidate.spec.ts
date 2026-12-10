import { describe, expect, it } from 'vitest';

import { walkBackToCandidate } from '#features/csv-import/model/parsing/data-boundary-detector/helpers/walk-back-to-candidate';

describe('walkBackToCandidate', () => {
  it('returns the last non-empty row before the supplied index', () => {
    expect(
      walkBackToCandidate(
        ['Date;Description;Amount;Balance', '', '2025-01-02;Shop one;-10;90'],
        2,
      ),
    ).toBe(0);
  });

  it('returns null when there is no non-empty row before the index', () => {
    expect(walkBackToCandidate(['', '2025-01-02;Shop one;-10;90'], 1)).toBe(
      null,
    );
    expect(walkBackToCandidate(['2025-01-02;Shop one;-10;90'], 0)).toBeNull();
  });
});
