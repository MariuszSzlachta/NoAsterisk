import type { DataAccessRequest } from '@privacy/domain/aggregates/data-access-request';
import type {
  DataAccessAuditEntry,
  DataAccessRequestWrite,
  StoredDataAccessPackage,
} from '@privacy/domain/ports/data-access-request-repository/types';

// ARCH-EXCEPTION: global-scope — privacy cases are controller-wide, including
// people without a workspace. Restricted to privacy operators and scoped grants.
export interface DataAccessRequestRepositoryPort {
  create(
    request: DataAccessRequest,
    audit: DataAccessAuditEntry,
  ): Promise<void>;
  findRetainedCollection(id: string): Promise<string | undefined>;
  find(id: string): Promise<DataAccessRequest | undefined>;
  findPackage(id: string): Promise<StoredDataAccessPackage | undefined>;
  findReceipt(
    id: string,
    key: string,
  ): Promise<DataAccessAuditEntry | undefined>;
  findGenerationReceipt(
    id: string,
    version: number,
  ): Promise<DataAccessAuditEntry | undefined>;
  save(write: DataAccessRequestWrite): Promise<boolean>;
  purgeExpired(): Promise<void>;
}
