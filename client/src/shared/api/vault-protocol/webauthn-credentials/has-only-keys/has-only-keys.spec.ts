import { describe, expect, it } from 'vitest';

import { hasOnlyKeys } from '#shared/api/vault-protocol/webauthn-credentials/has-only-keys';

describe('hasOnlyKeys', () => {
  it('accepts objects containing only the allowlisted keys', () => {
    expect(hasOnlyKeys({ id: 'key', enabled: true }, ['id', 'enabled'])).toBe(
      true,
    );
  });

  it('rejects objects containing an unlisted key', () => {
    expect(hasOnlyKeys({ id: 'key', token: 'secret' }, ['id'])).toBe(false);
  });
});
