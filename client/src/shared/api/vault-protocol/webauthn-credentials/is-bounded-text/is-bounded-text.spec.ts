import { describe, expect, it } from 'vitest';

import { isBoundedText } from '#shared/api/vault-protocol/webauthn-credentials/is-bounded-text';

describe('isBoundedText', () => {
  it('accepts non-empty text within its maximum length', () => {
    expect(isBoundedText('value', 5)).toBe(true);
  });

  it.each([undefined, '', 'longer'])(
    'rejects absent or out-of-range text %#',
    (value) => {
      expect(isBoundedText(value, 5)).toBe(false);
    },
  );
});
