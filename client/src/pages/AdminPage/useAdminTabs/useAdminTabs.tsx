import { useReducer } from 'react';
import { useTranslation } from 'react-i18next';
import type { StoredTransaction } from '#model/transaction';

import { isAdminTabId } from '#pages/AdminPage/useAdminTabs/is-admin-tab-id';
import { reduceAdminTab } from '#pages/AdminPage/useAdminTabs/reduce-admin-tab';
import {
  AdminDashboard,
  DemoTransactionsTab,
  DictionariesTab,
  InviteCodesTab,
  UsersTab,
} from '#features/admin';
import type { FilterTab } from '#shared/ui/FilterTabs';

interface UseAdminTabsResult {
  readonly tabs: readonly FilterTab[];
  readonly activeTab: string;
  readonly handleTabChange: (id: string) => void;
  readonly ActiveTabContent: () => React.JSX.Element;
}

// ─── Hook ────────────────────────────────────────────────────────

export const useAdminTabs = (
  initialTab: string | undefined = 'overview',
  saveTransactions: (
    transactions: ReadonlyArray<StoredTransaction>,
  ) => Promise<void>,
): UseAdminTabsResult => {
  const { t } = useTranslation();
  const [activeTab, handleTabChange] = useReducer(
    reduceAdminTab,
    isAdminTabId(initialTab) ? initialTab : 'overview',
  );

  const tabs: readonly FilterTab[] = [
    { id: 'overview', label: t('admin.tabs.overview') },
    { id: 'users', label: t('admin.tabs.users') },
    { id: 'codes', label: t('admin.tabs.codes') },
    { id: 'dictionaries', label: t('admin.tabs.dictionaries') },
    { id: 'demo', label: t('admin.tabs.demo') },
  ];

  // ─── Tab Content Renderer ──────────────────────────────────────

  const renderTab = (): React.JSX.Element => {
    if (activeTab === 'overview') {
      return <AdminDashboard onNavigateToTab={handleTabChange} />;
    }

    if (activeTab === 'users') {
      return <UsersTab />;
    }

    if (activeTab === 'codes') {
      return <InviteCodesTab />;
    }

    if (activeTab === 'dictionaries') {
      return <DictionariesTab />;
    }

    return <DemoTransactionsTab saveTransactions={saveTransactions} />;
  };

  return { tabs, activeTab, handleTabChange, ActiveTabContent: renderTab };
};
