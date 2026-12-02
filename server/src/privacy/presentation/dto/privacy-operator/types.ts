import type { Request } from 'express';

export interface PrivacyOperatorRequest extends Request {
  readonly user: { readonly userId: string; readonly role: string };
}
