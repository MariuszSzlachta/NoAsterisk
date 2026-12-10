import { describe, expect, it } from 'vitest';

import { getTrendClass } from '#features/analytics/model/getTrendClass/getTrendClass';

const testCases: ReadonlyArray<
  readonly [Parameters<typeof getTrendClass>[0], boolean, string]
> = [
  ['up', false, 'text-income'],
  ['down', false, 'text-expense'],
  ['neutral', false, 'text-muted-foreground'],
  ['up', true, 'text-expense'],
  ['down', true, 'text-income'],
  ['neutral', true, 'text-muted-foreground'],
];

describe('getTrendClass', () => {
  it.each(testCases)(
    'returns correct class for trend=%s inverted=%s',
    (trend, inverted, expected) => {
      expect(getTrendClass(trend, inverted)).toBe(expected);
    },
  );
});
