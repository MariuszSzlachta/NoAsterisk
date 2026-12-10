import { TRUSTED_DEVICE_ENROLLMENT_CONSTANTS } from '#shared/adapters/vault-protocol/trusted-device-enrollment/protocol-constants';

export const isBoundId = (value: string): boolean =>
  value.length > 0 &&
  value.length <= TRUSTED_DEVICE_ENROLLMENT_CONSTANTS.maxIdLength;
