import { Inject, Injectable } from '@nestjs/common';
import { createHash } from 'node:crypto';
import type { DataAccessRequest } from '@privacy/domain/aggregates/data-access-request';
import type { SubjectDataSection } from '@privacy/domain/ports/subject-data-repository/types';
import {
  DATA_ACCESS_REQUEST_REPOSITORY,
  type DataAccessRequestRepositoryPort,
} from '@privacy/domain/ports/data-access-request-repository';
import {
  DATA_ACCESS_PACKAGE_PROTECTOR,
  type DataAccessPackageProtectorPort,
} from '@privacy/domain/ports/data-access-package-protector';
import {
  PACKAGE_GENERATION_LOCK,
  type PackageGenerationLockPort,
} from '@privacy/domain/ports/package-generation-lock';
import { GetDataAccessRequestHandler } from '@privacy/application/queries/get-data-access-request';
import { ReadVerifiedSubjectHandler } from '@privacy/application/queries/read-verified-subject';
import { PrivacyWorkflowError } from '@privacy/application/errors/privacy-workflow-error';
import { serializeDataAccessPackage } from '@privacy/application/policies/serialize-data-access-package';
import { packageEncryptionContext } from '@privacy/application/policies/package-encryption-context';
import { privacyPackagePolicy } from '@privacy/application/constants/privacy-package-policy';
import type {
  PrepareDataAccessPackageCommand,
  PreparedDataAccessPackage,
  PreparedPackage,
  PrepareDataAccessPackageResult,
} from '@privacy/application/commands/prepare-data-access-package/types';

@Injectable()
export class PrepareDataAccessPackageHandler {
  constructor(
    private readonly getRequest: GetDataAccessRequestHandler,
    private readonly readSubject: ReadVerifiedSubjectHandler,
    @Inject(DATA_ACCESS_REQUEST_REPOSITORY)
    private readonly cases: DataAccessRequestRepositoryPort,
    @Inject(DATA_ACCESS_PACKAGE_PROTECTOR)
    private readonly protector: DataAccessPackageProtectorPort,
    @Inject(PACKAGE_GENERATION_LOCK)
    private readonly generation: PackageGenerationLockPort,
  ) {}

  async execute(
    command: PrepareDataAccessPackageCommand,
  ): Promise<PrepareDataAccessPackageResult> {
    const { id, expectedVersion } = command;
    const result = await this.generation.run(id, expectedVersion, () =>
      this.prepareOnce(command),
    );
    return result ?? { status: 'Preparing', version: expectedVersion };
  }

  private async prepareOnce(
    command: PrepareDataAccessPackageCommand,
  ): Promise<PreparedDataAccessPackage> {
    const { expectedVersion, actorRef, decision, disclosure, extracts } =
      command;
    const fingerprint = this.protector.fingerprint(
      JSON.stringify({
        expectedVersion,
        actorRef,
        decision,
        disclosure,
        extracts,
      }),
    );
    const previous = await this.findPreparedPackage(command, fingerprint);
    if (previous !== undefined) {
      return previous;
    }
    const request = await this.getRequest.execute(command.id);
    this.assertExpectedVersion(request, command.expectedVersion);
    const at = new Date().toISOString();
    const prepared = await this.preparePackage(request, command, at);
    return this.commitPackage(command, prepared, at, fingerprint);
  }

  private assertExpectedVersion(
    request: DataAccessRequest,
    expectedVersion: number,
  ): void {
    if (request.record.version !== expectedVersion) {
      throw new PrivacyWorkflowError('Conflict');
    }
  }

  private async findPreparedPackage(
    command: PrepareDataAccessPackageCommand,
    fingerprint: string,
  ): Promise<PreparedDataAccessPackage | undefined> {
    const keyedReceipt = await this.cases.findReceipt(
      command.id,
      command.idempotencyKey,
    );
    const receipt =
      keyedReceipt ??
      (await this.cases.findGenerationReceipt(
        command.id,
        command.expectedVersion,
      ));
    if (receipt === undefined) {
      return undefined;
    }
    const { packageRevision, packageDigest } = receipt;
    const expectedFingerprint =
      receipt.generationVersion === undefined
        ? this.protector.fingerprint(JSON.stringify(command))
        : fingerprint;
    const matchesCommand = receipt.fingerprint === expectedFingerprint;
    if (!matchesCommand || packageRevision === undefined) {
      throw new PrivacyWorkflowError('Conflict');
    }
    return { revision: packageRevision, digest: packageDigest };
  }

  private async preparePackage(
    request: DataAccessRequest,
    command: PrepareDataAccessPackageCommand,
    at: string,
  ): Promise<PreparedPackage> {
    const sections =
      command.decision.kind === 'Refused'
        ? []
        : await this.readSubject.execute(request);
    const assessed = this.recordBackendAssessments(request, sections, at);
    const body = serializeDataAccessPackage(assessed, command, sections);
    this.assertPackageSize(body);
    const digest = createHash('sha256').update(body).digest('hex');
    const revision = assessed.record.version + 1;
    const reviewed = assessed.review({
      revision,
      digest,
      decision: command.decision,
    });
    return { request: reviewed, revision, digest, body };
  }

  private recordBackendAssessments(
    request: DataAccessRequest,
    sections: readonly SubjectDataSection[],
    at: string,
  ): DataAccessRequest {
    const searchedThrough = request.record.receivedAt;
    return request.assessBackend(
      sections.map(({ source, outcome }) => ({
        source,
        outcome,
        checkedAt: at,
        searchedFrom: privacyPackagePolicy.backendSearchStart,
        searchedThrough,
        evidenceRef: 'backend-collection',
      })),
    );
  }

  private assertPackageSize(body: string): void {
    if (Buffer.byteLength(body) > privacyPackagePolicy.maxPackageBytes) {
      throw new PrivacyWorkflowError('Conflict');
    }
  }

  private async commitPackage(
    command: PrepareDataAccessPackageCommand,
    prepared: PreparedPackage,
    at: string,
    fingerprint: string,
  ): Promise<PreparedDataAccessPackage> {
    const { id, actorRef, expectedVersion, idempotencyKey } = command;
    const { request, revision, digest, body } = prepared;
    const saved = await this.cases.save({
      request,
      expectedVersion,
      audit: {
        action: 'PreparePackage',
        actorRef,
        at,
        fingerprint,
        idempotencyKey,
        packageRevision: revision,
        packageDigest: digest,
        generationVersion: expectedVersion,
      },
      packageEffect: {
        kind: 'Replace',
        package: {
          revision,
          encryptedPackage: this.protector.seal(
            body,
            packageEncryptionContext(id, revision),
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
    const committed = await this.findPreparedPackage(command, fingerprint);
    if (committed === undefined) {
      throw new PrivacyWorkflowError('Conflict');
    }
    return committed;
  }
}
