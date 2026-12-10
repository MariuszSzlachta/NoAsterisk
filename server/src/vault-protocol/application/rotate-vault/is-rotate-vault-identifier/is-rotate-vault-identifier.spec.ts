import { isRotateVaultIdentifier } from '@vault-protocol/application/rotate-vault/is-rotate-vault-identifier';

describe('isRotateVaultIdentifier', () => {
  it.each([
    ['', false],
    ['a'.repeat(128), true],
    ['a'.repeat(129), false],
  ])(
    'returns %s validity for an identifier of length %i',
    (value, expected) => {
      expect(isRotateVaultIdentifier(value)).toBe(expected);
    },
  );
});
