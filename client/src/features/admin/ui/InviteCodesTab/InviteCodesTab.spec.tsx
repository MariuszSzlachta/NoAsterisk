import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useInviteCodesTab } from '#features/admin/ui/hooks/useInviteCodesTab';
import type { UseInviteCodesTabResult } from '#features/admin/ui/hooks/useInviteCodesTab/use-invite-codes-tab-result';
import { InviteCodesTab } from '#features/admin/ui/InviteCodesTab/InviteCodesTab';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('#features/admin/ui/hooks/useInviteCodesTab', () => ({
  useInviteCodesTab: vi.fn<() => UseInviteCodesTabResult>(),
}));

describe('InviteCodesTab', () => {
  it('starts code generation from the loaded view', () => {
    const handleGenerate = vi.fn<() => void>();
    vi.mocked(useInviteCodesTab).mockReturnValue({
      status: 'loaded',
      codes: [],
      generatedCode: undefined,
      copyError: undefined,
      expiryDate: '',
      isGeneratePending: false,
      generateError: undefined,
      isDeletePending: false,
      deleteError: undefined,
      handleGenerate,
      handleExpiryChange:
        vi.fn<
          (event: { readonly target: { readonly value: string } }) => void
        >(),
      handleCopy: vi.fn<() => void>(),
      handleDelete: vi.fn<(codeId: string) => void>(),
    });

    render(<InviteCodesTab />);
    fireEvent.click(
      screen.getByRole('button', { name: 'admin.codes.generate' }),
    );

    expect(handleGenerate).toHaveBeenCalledOnce();
  });
});
