import { PrivacyWorkflowError } from '@privacy/application/errors/privacy-workflow-error';
import type {
  PrepareDataAccessPackageCommand,
  PreparedDataAccessPackage,
} from '@privacy/application/commands/prepare-data-access-package/types';
import type { DataAccessRequestRepositoryPort } from '@privacy/domain/ports/data-access-request-repository';
import type { DataAccessPackageProtectorPort } from '@privacy/domain/ports/data-access-package-protector';

export const findPreparedPackage = async (
  cases: Pick<
    DataAccessRequestRepositoryPort,
    'findReceipt' | 'findGenerationReceipt'
  >,
  protector: Pick<DataAccessPackageProtectorPort, 'fingerprint'>,
  command: PrepareDataAccessPackageCommand,
  fingerprint: string,
): Promise<PreparedDataAccessPackage | undefined> => {
  const keyedReceipt = await cases.findReceipt(
    command.id,
    command.idempotencyKey,
  );
  const receipt =
    keyedReceipt ??
    (await cases.findGenerationReceipt(command.id, command.expectedVersion));
  if (receipt === undefined) {
    return undefined;
  }

  const { packageRevision, packageDigest } = receipt;
  const expectedFingerprint =
    receipt.generationVersion === undefined
      ? protector.fingerprint(JSON.stringify(command))
      : fingerprint;
  if (
    receipt.fingerprint !== expectedFingerprint ||
    packageRevision === undefined
  ) {
    throw new PrivacyWorkflowError('Conflict');
  }

  return { revision: packageRevision, digest: packageDigest };
};
