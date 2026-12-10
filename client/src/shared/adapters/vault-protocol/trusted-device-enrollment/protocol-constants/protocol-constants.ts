interface TrustedDeviceEnrollmentConstants {
  readonly formatVersion: 1;
  readonly kind: 'budgetflow/trusted-device-qr';
  readonly domain: 'budgetflow/trusted-device-qr/v1';
  readonly maxRequestBytes: number;
  readonly maxResponseBytes: number;
  readonly maxIdLength: number;
}

export const TRUSTED_DEVICE_ENROLLMENT_CONSTANTS: TrustedDeviceEnrollmentConstants =
  Object.freeze({
    formatVersion: 1,
    kind: 'budgetflow/trusted-device-qr',
    domain: 'budgetflow/trusted-device-qr/v1',
    maxRequestBytes: 8_192,
    maxResponseBytes: 32_768,
    maxIdLength: 128,
  });
