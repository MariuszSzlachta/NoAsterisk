import { stringifyJsonObject } from '@shared/infrastructure/stringify-json-object';

describe('stringifyJsonObject', () => {
  it('returns the JSON string for an object', () => {
    expect(stringifyJsonObject({ value: 'ready' })).toBe('{"value":"ready"}');
  });

  it('returns undefined when the object serializes to undefined', () => {
    expect(stringifyJsonObject({ toJSON: () => undefined })).toBeUndefined();
  });
});
