import type {
  DataAccessRequestSnapshot,
  PackageRevision,
} from '@privacy/domain/aggregates/data-access-request/types';

export const canReviewDisclosure = (
  snapshot: DataAccessRequestSnapshot,
  draft: PackageRevision,
): boolean => {
  if (draft.decision.kind === 'Refused') {
    return true;
  }

  const { scope, assessments, verification } = snapshot;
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
};
