import type { DataAccessRequest } from '@privacy/domain/aggregates/data-access-request';

export interface StoredDataAccessPackage {
  readonly revision: number;
  readonly encryptedPackage: string;
  readonly expiresAt: Date;
  readonly grantDigest?: string;
}

export type PackageEffect =
  | { readonly kind: 'Keep' | 'Remove' | 'Revoke' }
  | { readonly kind: 'Require'; readonly revision: number }
  | { readonly kind: 'Replace'; readonly package: StoredDataAccessPackage }
  | {
      readonly kind: 'Grant';
      readonly revision: number;
      readonly digest: string;
    }
  | {
      readonly kind: 'CheckGrant';
      readonly revision: number;
      readonly digest: string;
    };

export interface DataAccessAuditEntry {
  readonly actorRef?: string;
  readonly at: string;
  readonly action: string;
  readonly idempotencyKey?: string;
  readonly fingerprint?: string;
  readonly packageRevision?: number;
  readonly packageDigest?: string;
  readonly generationVersion?: number;
}

export interface DataAccessRequestWrite {
  readonly request: DataAccessRequest;
  readonly audit: DataAccessAuditEntry;
  readonly expectedVersion: number;
  readonly packageEffect: PackageEffect;
  readonly retainedCollection?: string | null;
}
