import { canonicalizeJsonValue } from '@shared/infrastructure/canonicalize-json-value';

describe('canonicalizeJsonValue', () => {
  it('sorts nested object keys while preserving array order', () => {
    expect(
      canonicalizeJsonValue({
        z: [{ z: true, a: null }],
        a: 1,
      }),
    ).toEqual({
      a: 1,
      z: [{ a: null, z: true }],
    });
  });

  it('uses the supplied key comparator', () => {
    expect(
      canonicalizeJsonValue({ b: 1, A: 2, a: 3 }, (left, right) =>
        left.localeCompare(right),
      ),
    ).toEqual({ A: 2, a: 3, b: 1 });
  });
});
