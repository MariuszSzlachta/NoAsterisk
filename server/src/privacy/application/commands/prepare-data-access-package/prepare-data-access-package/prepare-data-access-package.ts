import { createHash } from 'node:crypto';
import type { DataAccessRequestRepositoryPort } from '@privacy/domain/ports/data-access-request-repository';
import type { DataAccessPackageProtectorPort } from '@privacy/domain/ports/data-access-package-protector';
import type { GetDataAccessRequestHandler } from '@privacy/application/queries/get-data-access-request';
import type { ReadVerifiedSubjectHandler } from '@privacy/application/queries/read-verified-subject';
import { PrivacyWorkflowError } from '@privacy/application/errors/privacy-workflow-error';
import { serializeDataAccessPackage } from '@privacy/application/policies/serialize-data-access-package';
import { packageEncryptionContext } from '@privacy/application/policies/package-encryption-context';
import { privacyPackagePolicy } from '@privacy/application/constants/privacy-package-policy';
import { findPreparedPackage } from '@privacy/application/commands/prepare-data-access-package/find-prepared-package';
import type {
  PrepareDataAccessPackageCommand,
  PreparedDataAccessPackage,
} from '@privacy/application/commands/prepare-data-access-package/types';

interface Dependencies {
  readonly command: PrepareDataAccessPackageCommand;
  readonly getRequest: Pick<GetDataAccessRequestHandler, 'execute'>;
  readonly readSubject: Pick<ReadVerifiedSubjectHandler, 'execute'>;
  readonly cases: DataAccessRequestRepositoryPort;
  readonly protector: DataAccessPackageProtectorPort;
}

export const prepareDataAccessPackage = async ({
  command,
  getRequest,
  readSubject,
  cases,
  protector,
}: Dependencies): Promise<PreparedDataAccessPackage> => {
  const { expectedVersion, actorRef, decision, disclosure, extracts } = command;
  const fingerprint = protector.fingerprint(
    JSON.stringify({
      expectedVersion,
      actorRef,
      decision,
      disclosure,
      extracts,
    }),
  );
  const previous = await findPreparedPackage(
    cases,
    protector,
    command,
    fingerprint,
  );
  if (previous !== undefined) {
    return previous;
  }

  const request = await getRequest.execute(command.id);
  if (request.record.version !== command.expectedVersion) {
    throw new PrivacyWorkflowError('Conflict');
  }

  const at = new Date().toISOString();
  const sections =
    command.decision.kind === 'Refused'
      ? []
      : await readSubject.execute(request);
  const searchedThrough = request.record.receivedAt;
  const assessed = request.assessBackend(
    sections.map(({ source, outcome }) => ({
      source,
      outcome,
      checkedAt: at,
      searchedFrom: privacyPackagePolicy.backendSearchStart,
      searchedThrough,
      evidenceRef: 'backend-collection',
    })),
  );
  const body = serializeDataAccessPackage(assessed, command, sections);
  if (Buffer.byteLength(body) > privacyPackagePolicy.maxPackageBytes) {
    throw new PrivacyWorkflowError('Conflict');
  }

  const digest = createHash('sha256').update(body).digest('hex');
  const revision = assessed.record.version + 1;
  const reviewed = assessed.review({
    revision,
    digest,
    decision: command.decision,
  });
  const saved = await cases.save({
    request: reviewed,
    expectedVersion,
    audit: {
      action: 'PreparePackage',
      actorRef,
      at,
      fingerprint,
      idempotencyKey: command.idempotencyKey,
      packageRevision: revision,
      packageDigest: digest,
      generationVersion: expectedVersion,
    },
    packageEffect: {
      kind: 'Replace',
      package: {
        revision,
        encryptedPackage: protector.seal(
          body,
          packageEncryptionContext(command.id, revision),
        ),
        expiresAt: new Date(
          Date.parse(at) + privacyPackagePolicy.storageLifetimeMs,
        ),
      },
    },
  });
  if (saved) {
    return { revision, digest };
  }

  const committed = await findPreparedPackage(
    cases,
    protector,
    command,
    fingerprint,
  );
  if (committed === undefined) {
    throw new PrivacyWorkflowError('Conflict');
  }

  return committed;
};
