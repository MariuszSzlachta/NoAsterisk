import type { DataAccessPackageProtectorPort } from '@privacy/domain/ports/data-access-package-protector';
import type { DeliveryCredentials } from '@privacy/application/commands/change-delivery-access/types';

export const digestDeliveryCredentials = (
  protector: DataAccessPackageProtectorPort,
  caseId: string,
  revision: number,
  recipientRef: string,
  credentials: DeliveryCredentials,
): string =>
  protector.fingerprint(
    JSON.stringify([
      'recipient grant',
      caseId,
      revision,
      recipientRef,
      credentials.pickupKey,
      credentials.verificationCode,
    ]),
  );
