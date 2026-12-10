import { describe, expect, it } from 'vitest';

import { toDominantBaseline } from '#shared/adapters/charts/adapters/nivo/to-dominant-baseline';

describe('toDominantBaseline', () => {
  it.each(['middle', 'hanging', 'text-after-edge'])('preserves %s', (value) => {
    expect(toDominantBaseline(value)).toBe(value);
  });

  it.each([undefined, 12, 'invalid'])('uses auto for %s', (value) => {
    expect(toDominantBaseline(value)).toBe('auto');
  });
});
