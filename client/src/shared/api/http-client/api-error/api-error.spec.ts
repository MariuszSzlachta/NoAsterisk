import { describe, expect, it } from 'vitest';

import { ApiError } from '#shared/api/http-client/api-error';

describe('ApiError', () => {
  it('keeps the HTTP status, parsed body, and server error code', () => {
    const body = { code: 'STEP_UP_REQUIRED', message: 'Confirm your identity' };
    const error = new ApiError('HTTP 403: Forbidden', 403, body);

    expect(error).toMatchObject({
      name: 'ApiError',
      status: 403,
      body,
      code: 'STEP_UP_REQUIRED',
    });
  });

  it('leaves the code undefined when the response body has no string code', () => {
    const error = new ApiError('HTTP 500: Error', 500, { code: 12 });

    expect(error.code).toBeUndefined();
  });
});
