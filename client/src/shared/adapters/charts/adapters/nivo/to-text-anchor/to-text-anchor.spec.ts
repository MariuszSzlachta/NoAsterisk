import { describe, expect, it } from 'vitest';

import { toTextAnchor } from '#shared/adapters/charts/adapters/nivo/to-text-anchor';

describe('toTextAnchor', () => {
  it.each(['start', 'middle', 'end'])('preserves %s', (value) => {
    expect(toTextAnchor(value)).toBe(value);
  });

  it('uses start for unsupported values', () => {
    expect(toTextAnchor(undefined)).toBe('start');
  });
});
