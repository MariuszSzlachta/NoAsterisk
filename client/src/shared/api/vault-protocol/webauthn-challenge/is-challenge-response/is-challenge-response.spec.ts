import { describe, expect, it } from 'vitest';

import { isChallengeResponse } from '#shared/api/vault-protocol/webauthn-challenge/is-challenge-response';

describe('isChallengeResponse', () => {
  it('accepts a required authentication challenge', () => {
    expect(
      isChallengeResponse({
        challenge: 'encoded',
        expiresAt: '2026-09-12T00:00:00.000Z',
        type: 'authentication',
        userVerification: 'required',
      }),
    ).toBe(true);
  });

  it('rejects another challenge purpose or verification policy', () => {
    expect(
      isChallengeResponse({
        challenge: 'encoded',
        expiresAt: '2026-09-12T00:00:00.000Z',
        type: 'registration',
        userVerification: 'required',
      }),
    ).toBe(false);
  });
});
