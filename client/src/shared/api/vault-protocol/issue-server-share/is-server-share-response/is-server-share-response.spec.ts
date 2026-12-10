import { describe, expect, it } from 'vitest';

import { isServerShareResponse } from '#shared/api/vault-protocol/issue-server-share/is-server-share-response';

describe('isServerShareResponse', () => {
  it('accepts a fixed-width share and expiry', () => {
    expect(
      isServerShareResponse({
        serverShare: 'A'.repeat(44),
        expiresAt: '2026-09-12T00:00:00.000Z',
      }),
    ).toBe(true);
  });

  it.each([
    undefined,
    { serverShare: 'short', expiresAt: 'later' },
    { serverShare: 'A'.repeat(44), expiresAt: 1 },
  ])('rejects a response outside the share contract %#', (response) => {
    expect(isServerShareResponse(response)).toBe(false);
  });
});
