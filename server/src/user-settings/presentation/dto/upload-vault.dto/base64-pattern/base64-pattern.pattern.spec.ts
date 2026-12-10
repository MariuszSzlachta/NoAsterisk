import { describe, expect, it } from '@jest/globals';

import { BASE64_VALIDATION_PATTERNS } from '@user-settings/presentation/dto/upload-vault.dto/base64-pattern';

describe('BASE64_VALIDATION_PATTERNS', () => {
  it('defines a fixed chunk length and accepts a complete data chunk', () => {
    expect(BASE64_VALIDATION_PATTERNS.chunkLength).toBe(4096);
    expect(BASE64_VALIDATION_PATTERNS.chunk.test('A'.repeat(4096))).toBe(true);
  });

  it('accepts a complete Base64 value and rejects incomplete groups', () => {
    expect(BASE64_VALIDATION_PATTERNS.complete.test('Y2lwaGVydGV4dA==')).toBe(
      true,
    );
    expect(BASE64_VALIDATION_PATTERNS.complete.test('A===')).toBe(false);
  });
});
