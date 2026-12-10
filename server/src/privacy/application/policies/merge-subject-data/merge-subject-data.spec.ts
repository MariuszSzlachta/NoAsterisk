import { mergeSubjectData } from '@privacy/application/policies/merge-subject-data';
import type { SubjectDataSection } from '@privacy/domain/ports/subject-data-repository/types';

describe('mergeSubjectData', () => {
  it('merges fresh and retained values without duplicates and keeps source outcomes', () => {
    const fresh: readonly SubjectDataSection[] = [
      { source: 'Account', outcome: 'Found', values: [{ id: 'a' }] },
      { source: 'Devices', outcome: 'NoMatch', values: [] },
    ];
    const retained: readonly SubjectDataSection[] = [
      {
        source: 'Account',
        outcome: 'Found',
        values: [{ id: 'a' }, { id: 'b' }],
      },
      { source: 'Vault', outcome: 'Found', values: [{ id: 'v' }] },
    ];

    expect(mergeSubjectData(fresh, retained)).toEqual([
      {
        source: 'Account',
        outcome: 'Found',
        values: [{ id: 'a' }, { id: 'b' }],
      },
      { source: 'Devices', outcome: 'NoMatch', values: [] },
    ]);
  });
});
