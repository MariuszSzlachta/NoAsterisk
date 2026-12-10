import { compareGrantDigests } from '@privacy/application/policies/compare-grant-digests';

describe('compareGrantDigests', () => {
  it('matches equal digests and rejects missing, different or differently sized candidates', () => {
    expect(compareGrantDigests('0123456789abcdef', '0123456789abcdef')).toBe(
      true,
    );
    expect(compareGrantDigests(undefined, '0123456789abcdef')).toBe(false);
    expect(compareGrantDigests('0123456789abcdef', 'fedcba9876543210')).toBe(
      false,
    );
    expect(compareGrantDigests('short', 'longer')).toBe(false);
  });
});
