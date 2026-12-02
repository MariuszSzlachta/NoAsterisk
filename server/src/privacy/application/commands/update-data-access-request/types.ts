import type {
  DataAccessSource,
  DeadlineExtension,
  ExternalDataSource,
  SourceAssessment,
  VerificationOutcome,
} from '@privacy/domain/aggregates/data-access-request/types';

export type DataAccessUpdate =
  | { readonly action: 'BeginVerification' }
  | { readonly action: 'Verify'; readonly verification: VerificationOutcome }
  | { readonly action: 'Extend'; readonly extension: DeadlineExtension }
  | {
      readonly action: 'AssessSource';
      readonly assessment: SourceAssessment & {
        readonly source: ExternalDataSource;
      };
    }
  | {
      readonly action: 'ChangeScope';
      readonly scope: readonly DataAccessSource[];
    }
  | {
      readonly action: 'Approve';
      readonly revision: number;
      readonly digest: string;
    }
  | { readonly action: 'Close' };

export interface UpdateContext {
  readonly actorRef: string;
  readonly at: string;
  readonly expectedVersion: number;
}
