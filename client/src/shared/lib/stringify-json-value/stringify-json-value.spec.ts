import { describe, expect, it } from 'vitest';

import { stringifyJsonValue } from '#shared/lib/stringify-json-value';

describe('stringifyJsonValue', () => {
  it('serializes JSON values', () => {
    expect(stringifyJsonValue({ isValid: true })).toBe('{"isValid":true}');
  });

  it('returns undefined when object serialization produces no value', () => {
    const value = { toJSON: (): undefined => undefined };

    expect(stringifyJsonValue(value)).toBeUndefined();
  });
});
