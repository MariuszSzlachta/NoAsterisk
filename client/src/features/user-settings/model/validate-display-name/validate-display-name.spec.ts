import { describe, expect, it } from 'vitest';

import { validateDisplayName } from '#features/user-settings/model/validate-display-name';
import { MAX_DISPLAY_NAME_LENGTH } from '#features/user-settings/model/validate-display-name/constants/max-display-name-length';

describe('validateDisplayName', () => {
  it('accepts names at the configured limit', () => {
    expect(
      validateDisplayName('x'.repeat(MAX_DISPLAY_NAME_LENGTH)),
    ).toBeUndefined();
  });

  it('returns the too-long error when the limit is exceeded', () => {
    expect(validateDisplayName('x'.repeat(MAX_DISPLAY_NAME_LENGTH + 1))).toBe(
      'TOO_LONG',
    );
  });
});
