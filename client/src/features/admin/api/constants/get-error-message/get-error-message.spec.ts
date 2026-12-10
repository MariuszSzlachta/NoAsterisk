import { describe, expect, it } from 'vitest';

import { getErrorMessage } from '#features/admin/api/constants/get-error-message';

describe('getErrorMessage', () => {
  it('returns the message from an error', () => {
    expect(getErrorMessage(new Error('Access denied'))).toBe('Access denied');
  });

  it('returns undefined when there is no error', () => {
    expect(getErrorMessage(null)).toBeUndefined();
  });

  it('preserves an empty error message', () => {
    expect(getErrorMessage(new Error(''))).toBe('');
  });
});
