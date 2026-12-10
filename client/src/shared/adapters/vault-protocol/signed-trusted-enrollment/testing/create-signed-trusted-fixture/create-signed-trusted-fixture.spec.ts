import { describe, expect, it } from 'vitest';

import { signedTrustedRequestSchema } from '#shared/adapters/vault-protocol/signed-trusted-enrollment/parse-request/schema';
import { signedTrustedResponseSchema } from '#shared/adapters/vault-protocol/signed-trusted-enrollment/parse-response/schema';
import { createSignedTrustedFixture } from '#shared/adapters/vault-protocol/signed-trusted-enrollment/testing/create-signed-trusted-fixture';

describe('createSignedTrustedFixture', () => {
  it('returns internally consistent synthetic enrollment messages', async () => {
    const fixture = await createSignedTrustedFixture();

    expect(signedTrustedRequestSchema.safeParse(fixture.request).success).toBe(
      true,
    );
    expect(
      signedTrustedResponseSchema.safeParse(fixture.response).success,
    ).toBe(true);
    expect(fixture.response.intent).toEqual(fixture.request.intent);
  });
});
