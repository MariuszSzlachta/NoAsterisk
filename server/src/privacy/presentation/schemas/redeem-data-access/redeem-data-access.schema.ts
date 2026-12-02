import { z } from 'zod';
import { privacyInputFields as fields } from '@privacy/presentation/schemas/privacy-input-fields';

export const redeemDataAccessSchema = z.strictObject({
  pickupKey: fields.digest,
  verificationCode: fields.digest,
});
