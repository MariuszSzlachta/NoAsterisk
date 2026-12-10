import { parseJsonValue } from '@shared/application/parse-json-value';

describe('parseJsonValue', () => {
  it('parses JSON objects and primitives', () => {
    expect(parseJsonValue('{"key":"value"}')).toEqual({ key: 'value' });
    expect(parseJsonValue('"value"')).toBe('value');
    expect(parseJsonValue('null')).toBeNull();
  });

  it('returns undefined for malformed JSON', () => {
    expect(parseJsonValue('{invalid-json')).toBeUndefined();
  });
});
