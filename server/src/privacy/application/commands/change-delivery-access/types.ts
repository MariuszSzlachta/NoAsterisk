import type { DataAccessRequest } from '@privacy/domain/aggregates/data-access-request';
export interface DeliveryCredentials {
  readonly pickupKey: string;
  readonly verificationCode: string;
}

export type ChangeDeliveryAccess =
  | { readonly kind: 'Grant'; readonly idempotencyKey: string }
  | { readonly kind: 'Revoke' };

export interface DeliveryContext {
  readonly actorRef: string;
  readonly id: string;
  readonly request: DataAccessRequest;
  readonly expectedVersion: number;
  readonly revision: number;
  readonly recipientRef: string;
}
