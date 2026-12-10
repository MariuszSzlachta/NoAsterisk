import type { DataAccessRequest } from '@privacy/domain/aggregates/data-access-request';

export const mapOperatorCase = (request: DataAccessRequest): object => {
  const {
    id,
    receivedAt,
    openedAt,
    channel,
    state,
    scope,
    version,
    verification,
    assessments,
    extension,
    draft,
    approval,
    delivery,
    closedAt,
  } = request.record;
  if (state === 'Closed') {
    return {
      id,
      state,
      receivedAt,
      responseAt: delivery?.at,
      outcome: approval?.package.decision.kind,
      closedAt,
    };
  }

  return {
    id,
    receivedAt,
    openedAt,
    channel,
    state,
    scope,
    version,
    originalDeadline: request.originalDeadline,
    deadline: request.deadline,
    verification,
    assessments,
    extension,
    draft,
    approval,
    delivery,
  };
};
