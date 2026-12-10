import { compareJsonKeys } from '@shared/infrastructure/canonicalize-json-value/compare-json-keys';

describe('compareJsonKeys', () => {
  it('orders keys by UTF-16 code units', () => {
    expect(['b', 'A', 'a'].toSorted(compareJsonKeys)).toEqual(['A', 'a', 'b']);
    expect(compareJsonKeys('key', 'key')).toBe(0);
  });
});
