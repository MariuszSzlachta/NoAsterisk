import { describe, expect, it } from 'vitest';

import { createDateCapturePattern } from '#features/csv-import/model/parsing/date-parser/formats/create-date-capture-pattern';

describe('createDateCapturePattern', () => {
  it('creates capture groups from requested lengths', () => {
    const match = createDateCapturePattern([2, 4]).exec('120025');

    expect(match?.[0]).toBe('120025');
    expect(match?.[1]).toBe('12');
    expect(match?.[2]).toBe('0025');
  });
});
