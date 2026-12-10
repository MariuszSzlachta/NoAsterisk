import type { DataAccessRequestRepositoryPort } from '@privacy/domain/ports/data-access-request-repository';
import type { DataAccessPackageProtectorPort } from '@privacy/domain/ports/data-access-package-protector';
import type { GetDataAccessRequestHandler } from '@privacy/application/queries/get-data-access-request';
import { PrivacyWorkflowError } from '@privacy/application/errors/privacy-workflow-error';
import type {
  ChangeDeliveryAccess,
  DeliveryCredentials,
} from '@privacy/application/commands/change-delivery-access/types';
import { createDeliveryCredentials } from '@privacy/application/policies/create-delivery-credentials';
import { digestDeliveryCredentials } from '@privacy/application/policies/digest-delivery-credentials';

export const changeDeliveryAccess = async (
  getRequest: Pick<GetDataAccessRequestHandler, 'execute'>,
  cases: DataAccessRequestRepositoryPort,
  protector: DataAccessPackageProtectorPort,
  actorRef: string,
  id: string,
  expectedVersion: number,
  change: ChangeDeliveryAccess,
): Promise<DeliveryCredentials | undefined> => {
  const request = await getRequest.execute(id);
  const { approval, verification } = request.record;
  if (approval === undefined || verification === undefined) {
    throw new PrivacyWorkflowError('Conflict');
  }

  const revision = approval.package.revision;
  const recipientRef = verification.recipientRef;

  if (change.kind === 'Revoke') {
    if (request.record.version !== expectedVersion) {
      throw new PrivacyWorkflowError('Conflict');
    }

    const saved = await cases.save({
      request: request.changeDeliveryAccess(revision, true),
      expectedVersion,
      audit: {
        actorRef,
        at: new Date().toISOString(),
        action: 'RevokeDelivery',
      },
      packageEffect: { kind: 'Revoke' },
    });
    if (!saved) {
      throw new PrivacyWorkflowError('Conflict');
    }

    return undefined;
  }

  const { idempotencyKey } = change;
  const credentials = createDeliveryCredentials(
    protector,
    id,
    revision,
    idempotencyKey,
  );
  const digest = digestDeliveryCredentials(
    protector,
    id,
    revision,
    recipientRef,
    credentials,
  );
  const receipt = await cases.findReceipt(id, idempotencyKey);
  if (receipt !== undefined) {
    const draft = await cases.findPackage(id);
    const { state } = request.record;
    const isDeliveryState = state === 'Approved' || state === 'Delivered';
    const matchesReceipt =
      receipt.action === 'GrantDelivery' &&
      receipt.actorRef === actorRef &&
      receipt.fingerprint === digest;
    if (!matchesReceipt || !isDeliveryState || draft?.grantDigest !== digest) {
      throw new PrivacyWorkflowError('Conflict');
    }

    return credentials;
  }

  if (request.record.version !== expectedVersion) {
    throw new PrivacyWorkflowError('Conflict');
  }

  const saved = await cases.save({
    request: request.changeDeliveryAccess(revision, false),
    expectedVersion,
    audit: {
      actorRef,
      at: new Date().toISOString(),
      action: 'GrantDelivery',
      idempotencyKey,
      fingerprint: digest,
      packageRevision: revision,
    },
    packageEffect: { kind: 'Grant', revision, digest },
  });
  if (!saved) {
    throw new PrivacyWorkflowError('Conflict');
  }

  return credentials;
};
