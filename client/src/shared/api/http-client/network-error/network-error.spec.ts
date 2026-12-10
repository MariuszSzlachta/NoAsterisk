import { describe, expect, it } from 'vitest';

import { NetworkError } from '#shared/api/http-client/network-error';

describe('NetworkError', () => {
  it('preserves the underlying failure as its cause', () => {
    const cause = new TypeError('offline');
    const error = new NetworkError(cause);

    expect(error).toMatchObject({
      name: 'NetworkError',
      message: 'Unable to reach the server',
      cause,
    });
  });
});
