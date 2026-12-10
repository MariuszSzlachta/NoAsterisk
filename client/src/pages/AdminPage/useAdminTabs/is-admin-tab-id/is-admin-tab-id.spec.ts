import { describe, expect, it } from 'vitest';

import { isAdminTabId } from '#pages/AdminPage/useAdminTabs/is-admin-tab-id';

describe('isAdminTabId', () => {
  it('accepts known admin tab ids', () => {
    expect(isAdminTabId('overview')).toBe(true);
    expect(isAdminTabId('users')).toBe(true);
    expect(isAdminTabId('codes')).toBe(true);
    expect(isAdminTabId('dictionaries')).toBe(true);
    expect(isAdminTabId('demo')).toBe(true);
  });

  it('rejects unknown tab ids', () => {
    expect(isAdminTabId('settings')).toBe(false);
  });
});
