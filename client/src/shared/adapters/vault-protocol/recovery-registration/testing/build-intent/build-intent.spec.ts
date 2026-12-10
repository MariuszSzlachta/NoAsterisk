import { describe, expect, it } from 'vitest';

import { buildRecoveryRegistrationIntent } from '#shared/adapters/vault-protocol/recovery-registration/testing/build-intent';

describe('buildRecoveryRegistrationIntent', () => {
  it('supplies a future expiry and allows explicit fixture overrides', () => {
    const now = Date.now();
    const intent = buildRecoveryRegistrationIntent({
      challenge: 'B'.repeat(43),
    });

    expect(intent.challenge).toBe('B'.repeat(43));
    expect(Date.parse(intent.expiresAt)).toBeGreaterThan(now);
    expect(intent.accountId).toBe('account');
  });
});
