import { describe, expect, it } from '@jest/globals';

import { updatePreferencesSchema } from '@user-settings/presentation/dto/update-preferences.dto';

describe('updatePreferencesSchema', () => {
  it('accepts a partial update with supported values', () => {
    expect(updatePreferencesSchema.parse({ theme: 'dark' })).toEqual({
      theme: 'dark',
    });
  });

  it('preserves the empty-update validation message', () => {
    const result = updatePreferencesSchema.safeParse({});

    expect(result).toMatchObject({
      success: false,
      error: {
        issues: [
          {
            message: 'At least one preference field must be provided',
          },
        ],
      },
    });
  });

  it('rejects unsupported values and unknown fields', () => {
    expect(updatePreferencesSchema.safeParse({ theme: 'blue' }).success).toBe(
      false,
    );
    expect(
      updatePreferencesSchema.safeParse({ theme: 'dark', extra: true }).success,
    ).toBe(false);
  });
});
