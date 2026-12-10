import { describe, expect, it } from 'vitest';

import { omitProperty } from '#shared/lib/omit-property';

describe('omitProperty', () => {
  it('returns a copy without the selected property and preserves the input', () => {
    const record = { id: 'record-1', secret: 'private value' };

    const result = omitProperty(record, 'secret');

    expect(result).toEqual({ id: 'record-1' });
    expect(record).toEqual({ id: 'record-1', secret: 'private value' });
    expect(result).not.toBe(record);
  });

  it('returns a distinct copy when the selected property is absent', () => {
    const record = { id: 'record-1' };

    const result = omitProperty(record, 'id');

    expect(result).toEqual({});
    expect(record).toEqual({ id: 'record-1' });
  });
});
