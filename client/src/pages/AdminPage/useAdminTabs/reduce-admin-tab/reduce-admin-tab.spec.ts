import { describe, expect, it } from 'vitest';

import { reduceAdminTab } from '#pages/AdminPage/useAdminTabs/reduce-admin-tab';

describe('reduceAdminTab', () => {
  it('updates to a known tab', () => {
    expect(reduceAdminTab('overview', 'users')).toBe('users');
  });

  it('keeps the active tab for an unknown request', () => {
    expect(reduceAdminTab('overview', 'settings')).toBe('overview');
  });
});
