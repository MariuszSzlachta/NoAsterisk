import { DataAccessPackageProtector } from '@privacy/infrastructure/adapters/data-access-package-protector';

describe('DataAccessPackageProtector', () => {
  const key = Buffer.alloc(32, 7).toString('base64url');

  it('authenticates case and revision and uses a fresh nonce', () => {
    const protector = new DataAccessPackageProtector(key);
    const contents = 'synthetic account export';
    const sealed = protector.seal(contents, 'case:1');
    expect(sealed).not.toContain(contents);
    expect(protector.seal(contents, 'case:1')).not.toBe(sealed);
    expect(protector.open(sealed, 'case:1')).toBe(contents);
    expect(() => protector.open(sealed, 'case:2')).toThrow(
      'unable to authenticate',
    );
    const corrupted = Buffer.from(sealed, 'base64url');
    corrupted.reverse();
    expect(() =>
      protector.open(corrupted.toString('base64url'), 'case:1'),
    ).toThrow('unable to authenticate');
  });

  it('requires a canonical 32-byte key', () => {
    expect(() => new DataAccessPackageProtector('short')).toThrow(
      'Invalid privacy package key configuration.',
    );
    expect(() => new DataAccessPackageProtector(`${key}=`)).toThrow(
      'Invalid privacy package key configuration.',
    );
  });
});
