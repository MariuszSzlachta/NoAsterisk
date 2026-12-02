import type { DataAccessRequest } from '@privacy/domain/aggregates/data-access-request';
import type {
  ExternalDataSource,
  ResponseDecision,
} from '@privacy/domain/aggregates/data-access-request/types';

export interface ProcessingDisclosure {
  readonly confirmation:
    | 'ProcessesData'
    | 'DoesNotProcessData'
    | 'Undetermined';
  readonly purposes: readonly string[];
  readonly categories: readonly string[];
  readonly recipients: readonly string[];
  readonly retention: readonly string[];
  readonly rights: string;
  readonly complaintAndRemedy: string;
  readonly origins: readonly string[];
  readonly automatedDecisions: string;
  readonly transferSafeguards: string;
}

export interface ReviewedExternalExtract {
  readonly source: ExternalDataSource;
  readonly text: string;
}

export interface PrepareDataAccessPackageCommand {
  readonly id: string;
  readonly actorRef: string;
  readonly expectedVersion: number;
  readonly idempotencyKey: string;
  readonly decision: ResponseDecision;
  readonly disclosure: ProcessingDisclosure;
  readonly extracts: readonly ReviewedExternalExtract[];
}

export interface PreparedDataAccessPackage {
  readonly revision: number;
  readonly digest?: string;
}

export interface DataAccessPackagePreparing {
  readonly status: 'Preparing';
  readonly version: number;
}

export type PrepareDataAccessPackageResult =
  | PreparedDataAccessPackage
  | DataAccessPackagePreparing;

export interface PreparedPackage {
  readonly request: DataAccessRequest;
  readonly revision: number;
  readonly digest: string;
  readonly body: string;
}
