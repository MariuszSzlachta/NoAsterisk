import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { UserSettingsPage } from '#pages/UserSettingsPage';
import type {
  VaultCollectionBridge,
  VaultRecords,
} from '#features/user-settings';

const records: VaultRecords = {
  transactions: [],
  rules: [],
  categories: [],
  budgets: [],
  periodHistory: [],
  importHistory: [],
};
const collections: VaultCollectionBridge = {
  useRecords: () => records,
  getRecords: () => records,
  publish: () => undefined,
};

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('#features/user-settings', () => ({
  DangerSection: (): React.JSX.Element => <section>Danger settings</section>,
  PreferencesSection: (): React.JSX.Element => <section>Preferences</section>,
  ProfileSection: (): React.JSX.Element => <section>Profile</section>,
  SecuritySection: (): React.JSX.Element => <section>Security</section>,
  VaultSection: (): React.JSX.Element => <section>Vault</section>,
}));

describe('UserSettingsPage', () => {
  it('composes the settings sections under the page heading', () => {
    render(<UserSettingsPage collections={collections} />);

    expect(
      screen.getByRole('heading', { name: 'settings.title' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Profile')).toBeInTheDocument();
    expect(screen.getByText('Security')).toBeInTheDocument();
    expect(screen.getByText('Preferences')).toBeInTheDocument();
    expect(screen.getByText('Vault')).toBeInTheDocument();
    expect(screen.getByText('Danger settings')).toBeInTheDocument();
  });
});
