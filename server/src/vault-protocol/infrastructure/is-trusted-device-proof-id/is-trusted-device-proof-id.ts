import type { JsonValue } from '@shared/types/json-value';
import { trustedDeviceProofConstants } from '@vault-protocol/infrastructure/trusted-device-proof-constants';

export const isTrustedDeviceProofId = (
  value: JsonValue | undefined,
): value is string =>
  typeof value === 'string' &&
  value.length > 0 &&
  value.length <= trustedDeviceProofConstants.maxIdLength;
