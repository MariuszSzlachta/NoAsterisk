import { randomUUID } from 'node:crypto';
import type {
  DataAccessRequestSnapshot,
  DataAccessSource,
  DeadlineExtension,
  DeliveryProof,
  PackageApproval,
  PackageRevision,
  RequestIntake,
  SourceAssessment,
  VerificationOutcome,
} from '@privacy/domain/aggregates/data-access-request/types';
import { isConsistentDataAccessState } from '@privacy/domain/guards/is-consistent-data-access-state';
import { addCalendarMonths } from '@privacy/domain/dates/add-calendar-months';
import { privacyLocalDate } from '@privacy/domain/dates/privacy-local-date';
import { DataAccessInvariant } from '@privacy/domain/errors/data-access-invariant';
import { requireDataAccessInvariant } from '@privacy/domain/guards/require-data-access-invariant';

export class DataAccessRequest {
  private readonly snapshot: DataAccessRequestSnapshot;

  constructor(snapshot: DataAccessRequestSnapshot) {
    requireDataAccessInvariant(
      snapshot.subjectRef.trim().length > 0 &&
        snapshot.requesterRef.trim().length > 0 &&
        Number.isSafeInteger(snapshot.version) &&
        snapshot.version > 0 &&
        snapshot.scope.length > 0 &&
        new Set(snapshot.scope).size === snapshot.scope.length &&
        Date.parse(snapshot.receivedAt) <= Date.parse(snapshot.openedAt) &&
        isConsistentDataAccessState(snapshot),
    );
    this.snapshot = structuredClone(snapshot);
  }

  static open(intake: RequestIntake, openedAt: string): DataAccessRequest {
    return new DataAccessRequest({
      ...intake,
      id: randomUUID(),
      openedAt,
      version: 1,
      state: 'Received',
      assessments: [],
    });
  }

  get record(): DataAccessRequestSnapshot {
    return structuredClone(this.snapshot);
  }

  get originalDeadline(): string {
    return addCalendarMonths(privacyLocalDate(this.snapshot.receivedAt), 1);
  }

  get deadline(): string {
    return addCalendarMonths(
      privacyLocalDate(this.snapshot.receivedAt),
      1 + (this.snapshot.extension?.months ?? 0),
    );
  }

  beginVerification(): DataAccessRequest {
    requireDataAccessInvariant(this.snapshot.state === 'Received');
    return new DataAccessRequest({
      ...this.snapshot,
      version: this.snapshot.version + 1,
      state: 'Verification',
    });
  }

  verify(verification: VerificationOutcome): DataAccessRequest {
    requireDataAccessInvariant(
      this.snapshot.state === 'Verification' &&
        verification.method.trim().length > 0 &&
        verification.evidenceRef.trim().length > 0 &&
        verification.recipientRef.trim().length > 0,
    );
    return new DataAccessRequest({
      ...this.snapshot,
      version: this.snapshot.version + 1,
      state: 'Collection',
      verification,
    });
  }

  extend(extension: DeadlineExtension): DataAccessRequest {
    requireDataAccessInvariant(
      this.snapshot.state !== 'Delivered' &&
        this.snapshot.state !== 'Closed' &&
        this.snapshot.extension === undefined &&
        [1, 2].includes(extension.months) &&
        extension.reason.trim().length > 0 &&
        extension.evidenceRef.trim().length > 0 &&
        Date.parse(extension.notifiedAt) >=
          Date.parse(this.snapshot.receivedAt) &&
        privacyLocalDate(extension.notifiedAt) <= this.originalDeadline,
    );
    return new DataAccessRequest({
      ...this.snapshot,
      version: this.snapshot.version + 1,
      extension,
    });
  }

  changeScope(scope: readonly DataAccessSource[]): DataAccessRequest {
    requireDataAccessInvariant(
      this.snapshot.state === 'Collection' ||
        this.snapshot.state === 'Review' ||
        this.snapshot.state === 'Approved',
    );
    return new DataAccessRequest({
      ...this.snapshot,
      version: this.snapshot.version + 1,
      state: 'Collection',
      scope,
      assessments: this.snapshot.assessments.filter(({ source }) =>
        scope.includes(source),
      ),
      draft: undefined,
      approval: undefined,
    });
  }

  assess(assessment: SourceAssessment): DataAccessRequest {
    requireDataAccessInvariant(
      (this.snapshot.state === 'Collection' ||
        this.snapshot.state === 'Review' ||
        this.snapshot.state === 'Approved') &&
        this.snapshot.verification?.kind === 'Verified' &&
        this.snapshot.scope.includes(assessment.source) &&
        assessment.evidenceRef.trim().length > 0 &&
        Date.parse(assessment.searchedFrom) <=
          Date.parse(assessment.searchedThrough) &&
        Date.parse(assessment.searchedThrough) <=
          Date.parse(this.snapshot.receivedAt) &&
        Date.parse(assessment.checkedAt) >= Date.parse(this.snapshot.openedAt),
    );
    return new DataAccessRequest({
      ...this.snapshot,
      version: this.snapshot.version + 1,
      state: 'Collection',
      assessments: [
        ...this.snapshot.assessments.filter(
          ({ source }) => source !== assessment.source,
        ),
        assessment,
      ],
      draft: undefined,
      approval: undefined,
    });
  }

  assessBackend(assessments: readonly SourceAssessment[]): DataAccessRequest {
    return assessments.reduce<DataAccessRequest>(
      (request, assessment) => request.assess(assessment),
      this,
    );
  }

  review(draft: PackageRevision): DataAccessRequest {
    const { state } = this.snapshot;
    requireDataAccessInvariant(
      state === 'Collection' || state === 'Review' || state === 'Approved',
    );
    requireDataAccessInvariant(
      draft.revision === this.snapshot.version + 1 &&
        draft.digest.length === 64 &&
        (draft.decision.kind === 'Full' ||
          draft.decision.reason.trim().length > 0),
    );
    requireDataAccessInvariant(this.canReviewDisclosure(draft));
    return new DataAccessRequest({
      ...this.snapshot,
      version: this.snapshot.version + 1,
      state: 'Review',
      draft,
      approval: undefined,
    });
  }

  private canReviewDisclosure(draft: PackageRevision): boolean {
    if (draft.decision.kind === 'Refused') {
      return true;
    }
    const { scope, assessments, verification } = this.snapshot;
    const hasAssessmentForEverySource = scope.every((source) =>
      assessments.some((assessment) => assessment.source === source),
    );
    const hasDispositionForUnresolvedSources = assessments.every(
      ({ outcome, limitation }) =>
        outcome !== 'Unresolved' ||
        (draft.decision.kind === 'Partial' && Boolean(limitation?.trim())),
    );
    return (
      verification?.kind === 'Verified' &&
      hasAssessmentForEverySource &&
      hasDispositionForUnresolvedSources
    );
  }

  approve(
    approval: Omit<PackageApproval, 'package'> &
      Pick<PackageRevision, 'revision' | 'digest'>,
  ): DataAccessRequest {
    const { draft, state, openedAt } = this.snapshot;
    if (draft === undefined) {
      throw new DataAccessInvariant();
    }
    requireDataAccessInvariant(
      state === 'Review' &&
        draft.revision === approval.revision &&
        draft.digest === approval.digest &&
        approval.operatorId.trim().length > 0 &&
        Date.parse(approval.at) >= Date.parse(openedAt),
    );
    return new DataAccessRequest({
      ...this.snapshot,
      version: this.snapshot.version + 1,
      state: 'Approved',
      approval: {
        package: draft,
        at: approval.at,
        operatorId: approval.operatorId,
      },
    });
  }

  changeDeliveryAccess(revision: number, revoke: boolean): DataAccessRequest {
    requireDataAccessInvariant(
      (this.snapshot.state === 'Approved' ||
        (revoke && this.snapshot.state === 'Delivered')) &&
        this.snapshot.approval?.package.revision === revision,
    );
    return new DataAccessRequest({
      ...this.snapshot,
      version: this.snapshot.version + 1,
    });
  }

  deliver(delivery: DeliveryProof): DataAccessRequest {
    requireDataAccessInvariant(
      this.snapshot.state === 'Approved' &&
        this.snapshot.approval?.package.revision === delivery.revision &&
        this.snapshot.verification?.recipientRef === delivery.recipientRef &&
        delivery.evidenceRef.trim().length > 0 &&
        Date.parse(delivery.at) >= Date.parse(this.snapshot.approval.at),
    );
    return new DataAccessRequest({
      ...this.snapshot,
      version: this.snapshot.version + 1,
      state: 'Delivered',
      delivery,
    });
  }

  close(closedAt: string): DataAccessRequest {
    requireDataAccessInvariant(
      this.snapshot.state === 'Delivered' &&
        this.snapshot.delivery !== undefined &&
        Date.parse(closedAt) >= Date.parse(this.snapshot.delivery.at),
    );
    return new DataAccessRequest({
      ...this.snapshot,
      version: this.snapshot.version + 1,
      state: 'Closed',
      closedAt,
    });
  }
}
