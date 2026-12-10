import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { ProfileData } from '#features/user-settings/model/types/profile-data';
import { useProfileSection } from '#features/user-settings/ui/hooks/useProfileSection';
import type { UseProfileSectionResult } from '#features/user-settings/ui/hooks/useProfileSection/use-profile-section-result';
import { ProfileSection } from '#features/user-settings/ui/ProfileSection/ProfileSection';

const profile: ProfileData = {
  id: 'synthetic-user',
  email: 'synthetic@example.test',
  displayName: 'Synthetic User',
  role: 'Member',
  workspaceId: 'synthetic-workspace',
  createdAt: '2026-12-10T00:00:00.000Z',
};

const mocks = vi.hoisted(() => ({
  copyWorkspaceId: vi.fn<() => Promise<void>>(),
  addToast: vi.fn<(message: string, type: 'error') => void>(),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock('#features/user-settings/ui/hooks/useProfileSection', () => ({
  useProfileSection: vi.fn<() => UseProfileSectionResult>(),
}));
vi.mock('#features/user-settings/ui/hooks/useWorkspaceClipboard', () => ({
  useWorkspaceClipboard: () => ({
    handleCopyWorkspaceId: mocks.copyWorkspaceId,
  }),
}));
vi.mock('#shared/hooks/useToast', () => ({
  useToast: () => mocks.addToast,
}));

describe('ProfileSection', () => {
  it('saves an edited display name and copies the workspace identifier', () => {
    const handleNameChange = vi.fn<(value: string) => void>();
    const handleSave = vi.fn<() => Promise<boolean>>().mockResolvedValue(true);
    vi.mocked(useProfileSection).mockReturnValue({
      profile,
      isLoading: false,
      editedName: 'Synthetic User',
      nameError: undefined,
      isDirty: true,
      isSaving: false,
      handleNameChange,
      handleSave,
      handleCancel: vi.fn<() => void>(),
    });

    render(<ProfileSection />);

    fireEvent.change(screen.getByLabelText('settings.profile.displayName'), {
      target: { value: 'Updated User' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: 'settings.profile.save' }),
    );
    fireEvent.click(
      screen.getByRole('button', { name: 'settings.profile.copyWorkspaceId' }),
    );

    expect(handleNameChange).toHaveBeenCalledWith('Updated User');
    expect(handleSave).toHaveBeenCalledOnce();
    expect(mocks.copyWorkspaceId).toHaveBeenCalledOnce();
  });
});
