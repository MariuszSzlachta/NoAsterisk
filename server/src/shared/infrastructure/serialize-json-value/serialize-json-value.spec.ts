import { serializeJsonValue } from '@shared/infrastructure/serialize-json-value';

describe('serializeJsonValue', () => {
  it('returns a JSON value from typed domain objects', () => {
    expect(serializeJsonValue({ items: ['valid'], active: true })).toEqual({
      items: ['valid'],
      active: true,
    });
  });

  it('omits optional undefined fields like JSON serialization', () => {
    expect(
      serializeJsonValue({ present: 'value', omitted: undefined }),
    ).toEqual({ present: 'value' });
  });

  it('rejects objects whose toJSON method returns undefined', () => {
    expect(() => serializeJsonValue({ toJSON: () => undefined })).toThrow(
      'Value cannot be represented as JSON',
    );
  });
});
