import type { DataAccessPackageProtectorPort } from '@privacy/domain/ports/data-access-package-protector';
import type { DeliveryCredentials } from '@privacy/application/commands/change-delivery-access/types';

export const createDeliveryCredentials = (
  protector: DataAccessPackageProtectorPort,
  caseId: string,
  revision: number,
  idempotencyKey: string,
): DeliveryCredentials => ({
  pickupKey: protector.fingerprint(
    JSON.stringify(['pickup-key', caseId, revision, idempotencyKey]),
  ),
  verificationCode: protector.fingerprint(
    JSON.stringify(['verification-code', caseId, revision, idempotencyKey]),
  ),
});
