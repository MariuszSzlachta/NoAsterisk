import { describe, expect, it } from 'vitest';

import { demoTransactionSamples } from '#features/admin/model/demoTransactionSamples';

describe('demoTransactionSamples', () => {
  it('provides 300 distinct fictional transactions', () => {
    expect(demoTransactionSamples).toHaveLength(300);
    expect(
      new Set(
        demoTransactionSamples.map(({ title, amount }) => `${title}:${amount}`),
      ).size,
    ).toBe(300);
    expect(
      demoTransactionSamples.every(({ title }) => title.startsWith('[DEMO]')),
    ).toBe(true);
  });
});
