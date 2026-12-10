import { isJsonObject } from '@shared/application/is-json-object';

describe('isJsonObject', () => {
  it('accepts JSON objects', () => {
    expect(isJsonObject({ key: 'value' })).toBe(true);
  });

  it('rejects a missing JSON value', () => {
    expect(isJsonObject(undefined)).toBe(false);
  });

  it.each([null, 'value', 1, true, []])(
    'rejects non-object JSON values: %s',
    (value) => {
      expect(isJsonObject(value)).toBe(false);
    },
  );
});
