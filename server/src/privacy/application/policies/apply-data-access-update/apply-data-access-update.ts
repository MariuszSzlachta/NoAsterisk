import type { DataAccessRequest } from '@privacy/domain/aggregates/data-access-request';
import type { DataAccessUpdate } from '@privacy/application/commands/update-data-access-request/types';

export const applyDataAccessUpdate = (
  request: DataAccessRequest,
  update: DataAccessUpdate,
  actorRef: string,
  at: string,
): DataAccessRequest => {
  switch (update.action) {
    case 'BeginVerification':
      return request.beginVerification();
    case 'Verify':
      return request.verify(update.verification);
    case 'Extend':
      return request.extend(update.extension);
    case 'AssessSource':
      return request.assess(update.assessment);
    case 'ChangeScope':
      return request.changeScope(update.scope);
    case 'Approve':
      return request.approve({
        revision: update.revision,
        digest: update.digest,
        operatorId: actorRef,
        at,
      });
    case 'Close':
      return request.close(at);
  }
};
