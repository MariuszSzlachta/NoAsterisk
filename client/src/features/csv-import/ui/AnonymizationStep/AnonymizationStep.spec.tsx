import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type {
  AnonymizationEntry,
  TransactionRow,
} from '#features/csv-import/model/types';
import { useImportWizardStore } from '#features/csv-import/store/useImportWizardStore';
import { AnonymizationStep } from '#features/csv-import/ui/AnonymizationStep/AnonymizationStep';

const wizardActions = vi.hoisted(() => ({
  handleNextStep: vi.fn<() => void>(),
  handlePrevStep: vi.fn<() => void>(),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('#features/csv-import/ui/hooks/useImportWizard', () => ({
  useImportWizard: () => wizardActions,
}));

vi.mock('#shared/adapters/grid', () => ({
  DataGrid: ({
    rows,
  }: {
    readonly rows: readonly {
      readonly id: string;
      readonly title: string;
    }[];
  }): React.JSX.Element => (
    <div role="grid">
      {rows.map((row) => (
        <div key={row.id} role="row">
          {row.title}
        </div>
      ))}
    </div>
  ),
}));

const rows: readonly TransactionRow[] = [
  {
    id: 'synthetic-safe-row',
    date: '2026-04-03',
    title: 'Synthetic public merchant',
    amount: -25,
    currency: 'PLN',
    status: 'ok',
  },
  {
    id: 'synthetic-anonymized-row',
    date: '2026-04-04',
    title: 'Synthetic masked transfer',
    amount: -40,
    currency: 'PLN',
    status: 'ok',
  },
];

const entries: readonly AnonymizationEntry[] = [
  {
    rowIndex: 0,
    originalTitle: 'Synthetic public merchant',
    anonymizedTitle: 'Synthetic public merchant',
    spans: [],
    status: 'safe',
    accepted: true,
  },
  {
    rowIndex: 1,
    originalTitle: 'Synthetic original transfer',
    anonymizedTitle: 'Synthetic masked transfer',
    spans: [],
    status: 'anonymized',
    accepted: false,
  },
];

describe('AnonymizationStep', () => {
  beforeEach(() => {
    useImportWizardStore.getState().reset();
    useImportWizardStore.setState({
      rows,
      anonymizationEntries: entries,
      columnMapping: { date: 'date', description: 'title', amount: 'amount' },
    });
    wizardActions.handleNextStep.mockClear();
    wizardActions.handlePrevStep.mockClear();
  });

  it('accepts entries, filters the visible rows, and advances the wizard', async () => {
    const user = userEvent.setup();
    render(<AnonymizationStep />);

    expect(screen.getByText('Synthetic public merchant')).toBeInTheDocument();
    expect(screen.getByText('Synthetic masked transfer')).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: 'import.anonymization.acceptAll' }),
    );
    expect(
      useImportWizardStore
        .getState()
        .anonymizationEntries.every((entry) => entry.accepted),
    ).toBe(true);

    await user.click(
      screen.getByRole('tab', {
        name: 'import.anonymization.legend.safe 1',
      }),
    );
    expect(screen.getByText('Synthetic public merchant')).toBeInTheDocument();
    expect(
      screen.queryByText('Synthetic masked transfer'),
    ).not.toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: 'import.upload.next' }),
    );
    expect(wizardActions.handleNextStep).toHaveBeenCalledOnce();
  });
});
