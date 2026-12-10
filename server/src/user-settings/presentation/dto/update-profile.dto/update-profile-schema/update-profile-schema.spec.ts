import { describe, expect, it } from '@jest/globals';

import { updateProfileSchema } from '@user-settings/presentation/dto/update-profile.dto';

describe('updateProfileSchema', () => {
  it('accepts empty and non-empty display names', () => {
    expect(updateProfileSchema.parse({ displayName: '' })).toEqual({
      displayName: '',
    });
    expect(updateProfileSchema.parse({ displayName: 'Mariusz' })).toEqual({
      displayName: 'Mariusz',
    });
  });

  it('rejects names over the limit and unknown fields', () => {
    expect(
      updateProfileSchema.safeParse({ displayName: 'a'.repeat(51) }).success,
    ).toBe(false);
    expect(
      updateProfileSchema.safeParse({ displayName: 'Mariusz', extra: true })
        .success,
    ).toBe(false);
  });
});
