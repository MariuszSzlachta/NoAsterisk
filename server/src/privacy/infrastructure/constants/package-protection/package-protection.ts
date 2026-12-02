export const packageProtection = {
  keyBytes: 32,
  nonceBytes: 12,
  tagBytes: 16,
  algorithm: 'aes-256-gcm',
} satisfies {
  readonly keyBytes: number;
  readonly nonceBytes: number;
  readonly tagBytes: number;
  readonly algorithm: 'aes-256-gcm';
};
