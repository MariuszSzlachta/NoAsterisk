import { describe, expect, it } from 'vitest';

import { generateCodeResponseSchema } from '#features/admin/api/useGenerateCodeMutation/generate-code-response/generate-code-response.schema';

describe('generateCodeResponseSchema', () => {
  it('preserves the generated invite code response fields', () => {
    const response = {
      id: 'invite-1',
      code: 'BUDGET-TEST',
      expiresAt: '2026-12-31T23:59:59.000Z',
    };

    expect(generateCodeResponseSchema.parse(response)).toEqual(response);
  });

  it('accepts a generated code without an expiry', () => {
    expect(
      generateCodeResponseSchema.parse({ id: 'invite-1', code: 'BUDGET-TEST' }),
    ).toEqual({ id: 'invite-1', code: 'BUDGET-TEST', expiresAt: undefined });
  });
});
