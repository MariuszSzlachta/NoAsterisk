import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AdminRulesPage } from '#pages/AdminRulesPage';

const mocks = vi.hoisted(() => ({
  useAdminRulesPage:
    vi.fn<typeof import('#features/admin-rules').useAdminRulesPage>(),
  handleAddRule: vi.fn<() => void>(),
  handleEditRule: vi.fn<(id: string) => void>(),
  handleCloseForm: vi.fn<() => void>(),
  handleApplyRules: vi.fn<() => void>(),
}));

vi.mock('#features/admin-rules', () => ({
  RuleFormModal: (): React.JSX.Element => <div>Rule editor</div>,
  RulesTable: (): React.JSX.Element => <div>Rules table</div>,
  useAdminRulesPage: mocks.useAdminRulesPage,
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe('AdminRulesPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(mocks.useAdminRulesPage).mockReturnValue({
      showForm: false,
      editingRule: undefined,
      lastResult: undefined,
      handleAddRule: mocks.handleAddRule,
      handleEditRule: mocks.handleEditRule,
      handleCloseForm: mocks.handleCloseForm,
      handleApplyRules: mocks.handleApplyRules,
    });
  });

  it('shows the rule workspace and forwards its primary actions', () => {
    render(<AdminRulesPage />);

    expect(
      screen.getByRole('heading', { name: 'rules.pageTitle' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Rules table')).toBeInTheDocument();
    expect(screen.getByText('Rule editor')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'rules.addRule' }));
    fireEvent.click(screen.getByRole('button', { name: 'rules.applyRules' }));

    expect(mocks.handleAddRule).toHaveBeenCalledOnce();
    expect(mocks.handleApplyRules).toHaveBeenCalledOnce();
  });
});
