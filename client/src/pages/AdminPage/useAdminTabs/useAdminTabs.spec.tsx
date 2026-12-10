import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useAdminTabs } from '#pages/AdminPage/useAdminTabs/useAdminTabs';
import { getArrayEntry } from '#shared/lib/get-array-entry';

// ─── Mocks ───────────────────────────────────────────────────────

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('#features/admin', () => ({
  AdminDashboard: () => null,
  DemoTransactionsTab: () => null,
  DictionariesTab: () => null,
  InviteCodesTab: () => null,
  UsersTab: () => null,
}));

const saveTransactions = (): Promise<void> => Promise.resolve();

// ─── Tests ───────────────────────────────────────────────────────

describe('useAdminTabs', () => {
  it('returns 5 tabs', () => {
    const { result } = renderHook(() =>
      useAdminTabs(undefined, saveTransactions),
    );

    expect(result.current.tabs).toHaveLength(5);
    expect(result.current.tabs.map((t) => t.id)).toEqual([
      'overview',
      'users',
      'codes',
      'dictionaries',
      'demo',
    ]);
  });

  it('starts with overview tab active', () => {
    const { result } = renderHook(() =>
      useAdminTabs(undefined, saveTransactions),
    );

    expect(result.current.activeTab).toBe('overview');
  });

  it('opens the requested demo tab', () => {
    const { result } = renderHook(() => useAdminTabs('demo', saveTransactions));

    expect(result.current.activeTab).toBe('demo');
  });

  it('changes active tab', () => {
    const { result } = renderHook(() =>
      useAdminTabs(undefined, saveTransactions),
    );

    act(() => {
      result.current.handleTabChange('users');
    });

    expect(result.current.activeTab).toBe('users');
  });

  it('renders overview content by default', () => {
    const { result } = renderHook(() =>
      useAdminTabs(undefined, saveTransactions),
    );

    const Content = result.current.ActiveTabContent;
    expect(Content).toBeDefined();
  });

  it('renders different content for each tab', () => {
    const { result } = renderHook(() =>
      useAdminTabs(undefined, saveTransactions),
    );

    const tabIds = ['overview', 'users', 'codes', 'dictionaries', 'demo'];
    for (const tabId of tabIds) {
      act(() => {
        result.current.handleTabChange(tabId);
      });
      expect(result.current.ActiveTabContent).toBeDefined();
    }
  });

  it('tab labels use translation keys', () => {
    const { result } = renderHook(() =>
      useAdminTabs(undefined, saveTransactions),
    );

    expect(getArrayEntry(result.current.tabs, 0).label).toBe(
      'admin.tabs.overview',
    );
    expect(getArrayEntry(result.current.tabs, 1).label).toBe(
      'admin.tabs.users',
    );
    expect(getArrayEntry(result.current.tabs, 2).label).toBe(
      'admin.tabs.codes',
    );
    expect(getArrayEntry(result.current.tabs, 3).label).toBe(
      'admin.tabs.dictionaries',
    );
    expect(getArrayEntry(result.current.tabs, 4).label).toBe('admin.tabs.demo');
  });
});
