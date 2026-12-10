import { describe, expect, it } from '@jest/globals';

import { changePasswordSchema } from '@user-settings/presentation/dto/change-password.dto';

describe('changePasswordSchema', () => {
  it('accepts non-empty current and compliant new passwords', () => {
    expect(
      changePasswordSchema.parse({
        currentPassword: 'existing',
        newPassword: 'StrongPass1!',
      }),
    ).toEqual({
      currentPassword: 'existing',
      newPassword: 'StrongPass1!',
    });
  });

  it('rejects empty current passwords, weak new passwords and unknown fields', () => {
    expect(
      changePasswordSchema.safeParse({
        currentPassword: '',
        newPassword: 'StrongPass1!',
      }).success,
    ).toBe(false);
    expect(
      changePasswordSchema.safeParse({
        currentPassword: 'existing',
        newPassword: 'weak',
      }).success,
    ).toBe(false);
    expect(
      changePasswordSchema.safeParse({
        currentPassword: 'existing',
        newPassword: 'StrongPass1!',
        extra: true,
      }).success,
    ).toBe(false);
  });
});
