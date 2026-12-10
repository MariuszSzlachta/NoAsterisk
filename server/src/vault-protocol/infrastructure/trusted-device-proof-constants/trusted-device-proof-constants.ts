export const trustedDeviceProofConstants: {
  readonly domain: string;
  readonly kind: string;
  readonly formatVersion: number;
  readonly maxIdLength: number;
  readonly maxCiphertextLength: number;
  readonly maxSignatureLength: number;
} = Object.freeze({
  domain: 'budgetflow/trusted-device-qr/v1',
  kind: 'budgetflow/trusted-device-qr',
  formatVersion: 1,
  maxIdLength: 128,
  maxCiphertextLength: 44_000,
  maxSignatureLength: 512,
});
