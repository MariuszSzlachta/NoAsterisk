import { BcryptPasswordHasher } from '@auth/infrastructure/bcrypt-password-hasher.adapter';

describe('BcryptPasswordHasher', () => {
  it('hashes plaintext and verifies it without accepting a different value', async () => {
    const adapter = new BcryptPasswordHasher();
    const plainText = 'synthetic-password-for-bcrypt-spec';

    const hash = await adapter.hash(plainText);

    expect(hash).not.toBe(plainText);
    await expect(adapter.compare(plainText, hash)).resolves.toBe(true);
    await expect(adapter.compare('different-password', hash)).resolves.toBe(
      false,
    );
  });
});
