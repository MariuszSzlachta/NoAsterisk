export type DataAccessState =
  | 'Received'
  | 'Verification'
  | 'Collection'
  | 'Review'
  | 'Approved'
  | 'Delivered'
  | 'Closed';

export type BackendDataSource =
  | 'Account'
  | 'Permissions'
  | 'Invitations'
  | 'Passkeys'
  | 'Devices'
  | 'Vault';

export type ExternalDataSource = 'Logs' | 'Mail' | 'Copies';

export type DataAccessSource = BackendDataSource | ExternalDataSource;

export type SourceOutcome =
  | 'Found'
  | 'NoMatch'
  | 'NotApplicable'
  | 'Unresolved';

export interface SourceAssessment {
  readonly source: DataAccessSource;
  readonly outcome: SourceOutcome;
  readonly checkedAt: string;
  readonly searchedFrom: string;
  readonly searchedThrough: string;
  readonly evidenceRef: string;
  readonly limitation?: string;
}

export type VerificationOutcome =
  | {
      readonly kind: 'Verified';
      readonly method: string;
      readonly evidenceRef: string;
      readonly recipientRef: string;
      readonly accountId?: string;
    }
  | {
      readonly kind: 'Unconfirmed';
      readonly method: string;
      readonly evidenceRef: string;
      readonly recipientRef: string;
    };

export interface RequestIntake {
  readonly receivedAt: string;
  readonly channel: 'PrivacyMailbox' | 'Support' | 'Other';
  readonly subjectRef: string;
  readonly requesterRef: string;
  readonly scope: readonly DataAccessSource[];
}

export interface DeadlineExtension {
  readonly months: 1 | 2;
  readonly reason: string;
  readonly notifiedAt: string;
  readonly evidenceRef: string;
}

export type ResponseDecision =
  | { readonly kind: 'Full' }
  | { readonly kind: 'Partial' | 'Refused'; readonly reason: string };

export interface PackageRevision {
  readonly revision: number;
  readonly digest: string;
  readonly decision: ResponseDecision;
}

export interface PackageApproval {
  readonly package: PackageRevision;
  readonly operatorId: string;
  readonly at: string;
}

export interface DeliveryProof {
  readonly revision: number;
  readonly recipientRef: string;
  readonly at: string;
  readonly evidenceRef: string;
}

export interface DataAccessRequestSnapshot extends RequestIntake {
  readonly id: string;
  readonly openedAt: string;
  readonly version: number;
  readonly state: DataAccessState;
  readonly verification?: VerificationOutcome;
  readonly extension?: DeadlineExtension;
  readonly assessments: readonly SourceAssessment[];
  readonly draft?: PackageRevision;
  readonly approval?: PackageApproval;
  readonly delivery?: DeliveryProof;
  readonly closedAt?: string;
}
