import { canDiscloseDataAccessPackage } from '@privacy/application/policies/can-disclose-data-access-package';
import type { PrepareDataAccessPackageCommand } from '@privacy/application/commands/prepare-data-access-package/types';
import type { SourceAssessment } from '@privacy/domain/aggregates/data-access-request/types';

describe('canDiscloseDataAccessPackage', () => {
  it('allows a refusal only when it has no external extracts', () => {
    const disclosure: PrepareDataAccessPackageCommand['disclosure'] = {
      confirmation: 'ProcessesData',
      purposes: [],
      categories: [],
      recipients: [],
      retention: [],
      rights: '',
      complaintAndRemedy: '',
      origins: [],
      automatedDecisions: '',
      transferSafeguards: '',
    };

    expect(
      canDiscloseDataAccessPackage([], {
        decision: { kind: 'Refused', reason: 'No legal basis' },
        disclosure,
        extracts: [],
      }),
    ).toBe(true);
    expect(
      canDiscloseDataAccessPackage([], {
        decision: { kind: 'Refused', reason: 'No legal basis' },
        disclosure,
        extracts: [{ source: 'Mail', text: 'data' }],
      }),
    ).toBe(false);
  });

  it('requires one matching extract for every found external source', () => {
    const disclosure: PrepareDataAccessPackageCommand['disclosure'] = {
      confirmation: 'ProcessesData',
      purposes: [],
      categories: [],
      recipients: [],
      retention: [],
      rights: '',
      complaintAndRemedy: '',
      origins: [],
      automatedDecisions: '',
      transferSafeguards: '',
    };
    const mailAssessment = {
      source: 'Mail',
      outcome: 'Found',
      checkedAt: '2026-01-01T00:00:00.000Z',
      searchedFrom: '2025-01-01',
      searchedThrough: '2026-01-01',
      evidenceRef: 'evidence-1',
    } satisfies SourceAssessment;

    expect(
      canDiscloseDataAccessPackage([mailAssessment], {
        decision: { kind: 'Full' },
        disclosure,
        extracts: [{ source: 'Mail', text: 'data' }],
      }),
    ).toBe(true);
    expect(
      canDiscloseDataAccessPackage([mailAssessment], {
        decision: { kind: 'Full' },
        disclosure,
        extracts: [],
      }),
    ).toBe(false);
  });

  it('rejects unmatched extracts and inconsistent processing disclosure', () => {
    const disclosure: PrepareDataAccessPackageCommand['disclosure'] = {
      confirmation: 'ProcessesData',
      purposes: [],
      categories: [],
      recipients: [],
      retention: [],
      rights: '',
      complaintAndRemedy: '',
      origins: [],
      automatedDecisions: '',
      transferSafeguards: '',
    };
    const mailAssessment = {
      source: 'Mail',
      outcome: 'Found',
      checkedAt: '2026-01-01T00:00:00.000Z',
      searchedFrom: '2025-01-01',
      searchedThrough: '2026-01-01',
      evidenceRef: 'evidence-1',
    } satisfies SourceAssessment;

    expect(
      canDiscloseDataAccessPackage([], {
        decision: { kind: 'Full' },
        disclosure,
        extracts: [{ source: 'Mail', text: 'data' }],
      }),
    ).toBe(false);
    expect(
      canDiscloseDataAccessPackage([mailAssessment], {
        decision: { kind: 'Full' },
        disclosure: { ...disclosure, confirmation: 'DoesNotProcessData' },
        extracts: [{ source: 'Mail', text: 'data' }],
      }),
    ).toBe(false);
  });

  it('does not require external extracts for backend-only findings', () => {
    const disclosure: PrepareDataAccessPackageCommand['disclosure'] = {
      confirmation: 'ProcessesData',
      purposes: [],
      categories: [],
      recipients: [],
      retention: [],
      rights: '',
      complaintAndRemedy: '',
      origins: [],
      automatedDecisions: '',
      transferSafeguards: '',
    };

    expect(
      canDiscloseDataAccessPackage(
        [
          {
            source: 'Account',
            outcome: 'Found',
            checkedAt: '2026-01-01T00:00:00.000Z',
            searchedFrom: '2025-01-01',
            searchedThrough: '2026-01-01',
            evidenceRef: 'evidence-1',
          },
        ],
        {
          decision: { kind: 'Partial', reason: 'Limited scope' },
          disclosure,
          extracts: [],
        },
      ),
    ).toBe(true);
  });
});
