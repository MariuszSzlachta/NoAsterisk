import { describe, expect, it } from 'vitest';

import { parseJsonValue } from '#shared/lib/parse-json-value';

describe('parseJsonValue', () => {
  it('returns parsed JSON primitives, arrays, and objects', () => {
    expect(parseJsonValue('null')).toBeNull();
    expect(parseJsonValue('[1,"two"]')).toEqual([1, 'two']);
    expect(parseJsonValue('{"key":"value"}')).toEqual({ key: 'value' });
  });

  it('returns undefined for malformed JSON', () => {
    expect(parseJsonValue('{')).toBeUndefined();
  });
});
