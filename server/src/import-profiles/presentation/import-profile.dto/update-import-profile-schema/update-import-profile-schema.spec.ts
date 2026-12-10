import { describe, expect, it } from '@jest/globals';

import { updateImportProfileSchema } from '@import-profiles/presentation/import-profile.dto/update-import-profile-schema';

describe('updateImportProfileSchema', () => {
  it('accepts a partial update', () => {
    expect(updateImportProfileSchema.parse({ name: 'New name' })).toEqual({
      name: 'New name',
    });
  });

  it('requires at least one known field', () => {
    expect(updateImportProfileSchema.safeParse({}).success).toBe(false);
    expect(updateImportProfileSchema.safeParse({ extra: true }).success).toBe(
      false,
    );
  });
});
