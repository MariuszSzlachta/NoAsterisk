import { createHash, randomUUID } from 'node:crypto';
import type { PackageRevision } from '@privacy/domain/aggregates/data-access-request/types';
import type { ApprovedAccess } from '@privacy/application/commands/redeem-data-access-package/types';
import type { DataAccessRequestRepositoryPort } from '@privacy/domain/ports/data-access-request-repository';
import type { DataAccessPackageProtectorPort } from '@privacy/domain/ports/data-access-package-protector';
import type { DeliveryCredentials } from '@privacy/application/commands/change-delivery-access/types';
import { PrivacyWorkflowError } from '@privacy/application/errors/privacy-workflow-error';
import { packageEncryptionContext } from '@privacy/application/policies/package-encryption-context';
import { digestDeliveryCredentials } from '@privacy/application/policies/digest-delivery-credentials';
import { compareGrantDigests } from '@privacy/application/policies/compare-grant-digests';

export const redeemDataAccessPackage = async (
  cases: DataAccessRequestRepositoryPort,
  protector: DataAccessPackageProtectorPort,
  id: string,
  credentials: DeliveryCredentials,
): Promise<string> => {
  const request = await cases.find(id);
  if (request === undefined) {
    throw new PrivacyWorkflowError('Denied');
  }

  const { state, approval, verification } = request.record;
  const canRetrieve = state === 'Approved' || state === 'Delivered';
  if (!canRetrieve || approval === undefined || verification === undefined) {
    throw new PrivacyWorkflowError('Denied');
  }

  const access: ApprovedAccess = {
    request,
    approval,
    recipientRef: verification.recipientRef,
  };

  const { revision } = access.approval.package;
  const digest = digestDeliveryCredentials(
    protector,
    id,
    revision,
    access.recipientRef,
    credentials,
  );
  const approved: PackageRevision = access.approval.package;
  const stored = await cases.findPackage(id);
  if (stored?.revision !== approved.revision) {
    throw new PrivacyWorkflowError('Denied');
  }

  if (!compareGrantDigests(stored.grantDigest, digest)) {
    throw new PrivacyWorkflowError('Denied');
  }

  const body = protector.open(
    stored.encryptedPackage,
    packageEncryptionContext(id, approved.revision),
  );
  const hasApprovedDigest =
    createHash('sha256').update(body).digest('hex') === approved.digest;
  if (!hasApprovedDigest) {
    throw new PrivacyWorkflowError('Denied');
  }

  const { request: approvedRequest, recipientRef } = access;
  const {
    id: requestId,
    state: approvedState,
    version,
  } = approvedRequest.record;
  if (approvedState === 'Delivered') {
    return body;
  }

  const at = new Date().toISOString();
  const saved = await cases.save({
    request: approvedRequest.deliver({
      revision,
      recipientRef,
      at,
      evidenceRef: randomUUID(),
    }),
    expectedVersion: version,
    audit: { at, action: 'RecipientDownload', packageRevision: revision },
    packageEffect: { kind: 'CheckGrant', revision, digest },
  });
  if (!saved) {
    const updated = await cases.find(requestId);
    const retryPackage = await cases.findPackage(requestId);
    const wasDelivered = updated?.record.delivery?.revision === revision;
    const hasSameGrant = compareGrantDigests(retryPackage?.grantDigest, digest);
    if (!wasDelivered || !hasSameGrant) {
      throw new PrivacyWorkflowError('Denied');
    }
  }

  return body;
};
