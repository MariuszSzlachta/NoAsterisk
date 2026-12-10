import { isConsistentDataAccessState } from '@privacy/domain/guards/is-consistent-data-access-state';
import { openRequestFixture } from '@privacy/domain/test-support/open-request-fixture';

describe('isConsistentDataAccessState', () => {
  it('accepts a valid newly opened request snapshot', () => {
    expect(isConsistentDataAccessState(openRequestFixture().record)).toBe(true);
  });

  it('rejects assessments outside the request scope', () => {
    const snapshot = openRequestFixture().record;

    expect(
      isConsistentDataAccessState({
        ...snapshot,
        assessments: [
          {
            source: 'Account',
            outcome: 'Found',
            checkedAt: '2026-02-02T10:00:00.000Z',
            searchedFrom: '2025-01-31',
            searchedThrough: '2026-01-31',
            evidenceRef: 'evidence-1',
          },
        ],
      }),
    ).toBe(false);
  });
});
