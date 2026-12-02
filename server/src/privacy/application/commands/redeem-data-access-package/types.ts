import type { DataAccessRequest } from '@privacy/domain/aggregates/data-access-request';
import type { PackageApproval } from '@privacy/domain/aggregates/data-access-request/types';

export interface ApprovedAccess {
  readonly request: DataAccessRequest;
  readonly approval: PackageApproval;
  readonly recipientRef: string;
}
