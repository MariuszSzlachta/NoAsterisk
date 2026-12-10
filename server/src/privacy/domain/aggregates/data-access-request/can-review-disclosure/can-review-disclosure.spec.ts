import { canReviewDisclosure } from '@privacy/domain/aggregates/data-access-request/can-review-disclosure';
import type {
  DataAccessRequestSnapshot,
  PackageRevision,
} from '@privacy/domain/aggregates/data-access-request/types';
import { openRequestFixture } from '@privacy/domain/test-support/open-request-fixture';

describe('canReviewDisclosure', () => {
  const refusal: PackageRevision = {
    revision: 1,
    digest: 'a'.repeat(64),
    decision: { kind: 'Refused', reason: 'Identity could not be established' },
  };

  it('allows a refusal without verified source assessments', () => {
    expect(canReviewDisclosure(openRequestFixture().record, refusal)).toBe(
      true,
    );
  });

  it('requires verified coverage for every requested source', () => {
    const snapshot: DataAccessRequestSnapshot = {
      ...openRequestFixture().beginVerification().record,
      verification: {
        kind: 'Verified',
        method: 'OperatorVerified',
        evidenceRef: 'verification-record',
        recipientRef: 'verified-recipient',
      },
    };
    const full: PackageRevision = {
      ...refusal,
      decision: { kind: 'Full' },
    };

    expect(canReviewDisclosure(snapshot, full)).toBe(false);
  });
});
