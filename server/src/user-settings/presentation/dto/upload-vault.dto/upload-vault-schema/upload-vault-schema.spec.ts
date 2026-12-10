import { describe, expect, it } from '@jest/globals';

import { uploadVaultSchema } from '@user-settings/presentation/dto/upload-vault.dto';
import { VAULT_LIMITS } from '@user-settings/presentation/dto/vault-limits';

describe('uploadVaultSchema', () => {
  it.each([
    [
      'valid first upload',
      { encryptedBlob: 'Y2lwaGVydGV4dA==', baseRevision: 0 },
    ],
    ['valid update', { encryptedBlob: 'Y2lwaGVydGV4dA==', baseRevision: 4 }],
  ])('accepts %s', (_, payload) => {
    expect(uploadVaultSchema.safeParse(payload).success).toBe(true);
  });

  it.each([
    ['missing revision', { encryptedBlob: 'Y2lwaGVydGV4dA==' }],
    [
      'negative revision',
      { encryptedBlob: 'Y2lwaGVydGV4dA==', baseRevision: -1 },
    ],
    [
      'non-integer revision',
      { encryptedBlob: 'Y2lwaGVydGV4dA==', baseRevision: 1.5 },
    ],
    [
      'unexpected field',
      { encryptedBlob: 'Y2lwaGVydGV4dA==', baseRevision: 0, secret: 'x' },
    ],
    ['malformed base64', { encryptedBlob: 'not ciphertext', baseRevision: 0 }],
  ])('rejects %s', (_, payload) => {
    expect(uploadVaultSchema.safeParse(payload).success).toBe(false);
  });

  it('accepts the configured encoded and decoded size limits', () => {
    const encryptedBlob = Buffer.alloc(VAULT_LIMITS.maxDecodedBytes).toString(
      'base64',
    );

    expect(encryptedBlob).toHaveLength(VAULT_LIMITS.maxEncodedBytes);
    expect(
      uploadVaultSchema.safeParse({ encryptedBlob, baseRevision: 0 }).success,
    ).toBe(true);
  });

  it('preserves the regex validation issue for malformed input', () => {
    const result = uploadVaultSchema.safeParse({
      encryptedBlob: 'not ciphertext',
      baseRevision: 0,
    });

    expect(result).toMatchObject({
      success: false,
      error: {
        issues: [
          {
            code: 'invalid_format',
            format: 'regex',
            pattern:
              '/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/',
            message:
              'Invalid string: must match pattern /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/',
          },
        ],
      },
    });
  });
});
