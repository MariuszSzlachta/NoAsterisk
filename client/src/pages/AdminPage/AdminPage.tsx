import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { Shield } from 'lucide-react';

import { useAdminTabs } from '#pages/AdminPage/useAdminTabs';
import { useTransactionsStore } from '#features/transactions';
import { FilterTabs } from '#shared/ui/FilterTabs';

// ─── Component ───────────────────────────────────────────────────

export const AdminPage = (): React.JSX.Element => {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const saveTransactions = useTransactionsStore(
    (state) => state.saveTransactions,
  );
  const { tabs, activeTab, handleTabChange, ActiveTabContent } = useAdminTabs(
    params.get('tab') ?? undefined,
    saveTransactions,
  );

  return (
    <div className="flex max-w-[1280px] flex-col gap-4">
      <div>
        <h1 className="text-lg font-semibold text-foreground">
          <Shield size={20} className="mr-2 inline-block text-primary" />
          {t('admin.pageTitle')}
        </h1>
      </div>

      <FilterTabs
        className="flex-wrap"
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={handleTabChange}
      />

      <ActiveTabContent />
    </div>
  );
};
