import { describe, expect, it } from 'vitest';

import { formatSyncDate } from '#features/user-settings/model/format-sync-date';

describe('formatSyncDate', () => {
  it('formats the local date and time with zero-padded fields', () => {
    expect(formatSyncDate('2026-06-15T12:34:00')).toBe('15.06.2026, 12:34');
  });
});
