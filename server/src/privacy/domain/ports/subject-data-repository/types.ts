import type { BackendDataSource } from '@privacy/domain/aggregates/data-access-request/types';

export interface SubjectDataLookup {
  readonly accountId?: string;
  readonly receivedAt: string;
  readonly scope: readonly BackendDataSource[];
}

export interface SubjectDataSection {
  readonly source: BackendDataSource;
  readonly outcome: 'Found' | 'NoMatch';
  readonly values: readonly object[];
}
