import { describe, expect, it } from '@jest/globals';

import { isValidBase64 } from '@user-settings/presentation/dto/upload-vault.dto/is-valid-base64';

describe('isValidBase64', () => {
  it.each(['Y2lwaGVydGV4dA==', 'YWJj', 'AAAA'])('accepts %s', (value) => {
    expect(isValidBase64(value)).toBe(true);
  });

  it.each(['not ciphertext', 'A===', 'AA=A', 'AAAA\n'])(
    'rejects %s',
    (value) => {
      expect(isValidBase64(value)).toBe(false);
    },
  );

  it('validates long payloads in bounded chunks', () => {
    expect(isValidBase64('A'.repeat(10_000_000))).toBe(true);
  });

  it('rejects invalid characters in a completed chunk', () => {
    expect(isValidBase64(`!${'A'.repeat(10_000)}`)).toBe(false);
  });
});
