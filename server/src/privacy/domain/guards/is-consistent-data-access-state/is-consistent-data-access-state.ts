import type { DataAccessRequestSnapshot } from '@privacy/domain/aggregates/data-access-request/types';

export const isConsistentDataAccessState = (
  snapshot: DataAccessRequestSnapshot,
): boolean => {
  const { state, verification, draft, approval, delivery, closedAt } = snapshot;
  const hasVerification = state !== 'Received' && state !== 'Verification';
  const hasDraft = hasVerification && state !== 'Collection';
  const hasApproval = hasDraft && state !== 'Review';
  const hasDelivery = state === 'Delivered' || state === 'Closed';
  return (
    (verification !== undefined) === hasVerification &&
    (draft !== undefined) === hasDraft &&
    (approval !== undefined) === hasApproval &&
    (delivery !== undefined) === hasDelivery &&
    (closedAt !== undefined) === (state === 'Closed') &&
    approval?.package.revision === (approval && draft?.revision) &&
    approval?.package.digest === (approval && draft?.digest) &&
    delivery?.revision === (delivery && approval?.package.revision) &&
    delivery?.recipientRef === (delivery && verification?.recipientRef) &&
    new Set(snapshot.assessments.map(({ source }) => source)).size ===
      snapshot.assessments.length &&
    snapshot.assessments.every(({ source }) => snapshot.scope.includes(source))
  );
};
