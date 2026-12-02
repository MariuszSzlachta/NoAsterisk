import type {
  BackendDataSource,
  DataAccessSource,
} from '@privacy/domain/aggregates/data-access-request/types';

export const isBackendDataSource = (
  source: DataAccessSource,
): source is BackendDataSource =>
  source !== 'Logs' && source !== 'Mail' && source !== 'Copies';
