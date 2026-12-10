import { describe, expect, it } from 'vitest';

import { formatNivoBarLabel } from '#shared/adapters/charts/adapters/nivo/format-nivo-bar-label';

describe('formatNivoBarLabel', () => {
  it('formats the numeric value as chart label text', () => {
    expect(formatNivoBarLabel({ value: 1250 })).toBe('1250');
  });
});
