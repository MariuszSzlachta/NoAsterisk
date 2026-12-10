import { describe, expect, it } from 'vitest';

import { resolveMonth } from '#features/csv-import/model/parsing/date-parser/locales/month-locales';

describe('resolveMonth', () => {
  it('resolves supported English and Polish month names case-insensitively', () => {
    expect(resolveMonth('MAR')).toBe(3);
    expect(resolveMonth('marzec')).toBe(3);
  });

  it('returns null when the month name is not supported', () => {
    expect(resolveMonth('not-a-month')).toBeNull();
  });
});
