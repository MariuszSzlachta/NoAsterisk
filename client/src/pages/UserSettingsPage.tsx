// ═══════════════════════════════════════════════════════════════════
// User Settings Page — Composes all settings sections
// ═══════════════════════════════════════════════════════════════════

import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import {
  DangerSection,
  PreferencesSection,
  ProfileSection,
  SecuritySection,
  VaultSection,
  useProfileQuery,
} from '#features/user-settings';
import { Card } from '#shared/ui/Card';

// ─── Page Component ──────────────────────────────────────────────

export const UserSettingsPage = (): React.JSX.Element => {
  const { t } = useTranslation();
  const { data: profile } = useProfileQuery();

  return (
    <div className="mx-auto grid w-full max-w-2xl auto-rows-min gap-6 px-4 py-6">
      <h1 className="text-lg font-semibold text-foreground">{t('settings.title')}</h1>
      <ProfileSection />
      <SecuritySection />
      <PreferencesSection />
      <VaultSection />
      {profile?.role === 'Superuser' && (
        <Card>
          <h2 className="text-sm font-semibold text-foreground">{t('admin.pageTitle')}</h2>
          <Link to="/admin?tab=demo" className="mt-2 self-start text-sm text-primary hover:underline">
            {t('admin.demo.title')}
          </Link>
        </Card>
      )}
      <DangerSection />
    </div>
  );
};
