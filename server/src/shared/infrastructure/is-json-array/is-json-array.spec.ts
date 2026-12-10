import { isJsonArray } from '@shared/infrastructure/is-json-array';

describe('isJsonArray', () => {
  it('accepts JSON arrays', () => {
    expect(isJsonArray(['value', 1])).toBe(true);
  });

  it('rejects a missing JSON value', () => {
    expect(isJsonArray(undefined)).toBe(false);
  });

  it.each([null, 'value', 1, true, {}])(
    'rejects non-array JSON values: %s',
    (value) => {
      expect(isJsonArray(value)).toBe(false);
    },
  );
});
