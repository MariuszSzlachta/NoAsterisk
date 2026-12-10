import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { StoredTransaction } from '#model/transaction';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ImportProgress } from '#features/csv-import/model/types';
import { ImportConfirmStep } from '#features/csv-import/ui/ImportConfirmStep/ImportConfirmStep';

const buildIdleProgress = (): ImportProgress => ({
  totalRows: 0,
  savedRows: 0,
  duplicatesSkipped: 0,
  rejectedRows: [],
  errors: [],
  status: 'idle',
});

interface MockUseImportSubmitResult {
  readonly progress: ImportProgress;
  readonly handleSubmitFromButton: () => void;
  readonly canSubmit: boolean;
  readonly importableCount: number;
}

const { mockHandleSubmit, mockHandlePrevStep, mockUseImportSubmit } =
  vi.hoisted(() => ({
    mockHandleSubmit: vi.fn<() => void>(),
    mockHandlePrevStep: vi.fn<() => void>(),
    mockUseImportSubmit: vi.fn<() => MockUseImportSubmitResult>(),
  }));

const createMockUseImportSubmitResult = (
  overrides: Partial<MockUseImportSubmitResult> = {},
): MockUseImportSubmitResult => ({
  progress: buildIdleProgress(),
  handleSubmitFromButton: mockHandleSubmit,
  canSubmit: true,
  importableCount: 247,
  ...overrides,
});

const addTransactions = (
  _transactions: ReadonlyArray<StoredTransaction>,
): void => {};

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (
      key: string,
      params?: Readonly<{
        count?: number;
        saved?: number;
        duplicates?: number;
        row?: number;
        reason?: string;
      }>,
    ) => {
      const map: Record<string, string> = {
        'import.confirm.title': 'Potwierdzenie importu',
        'import.confirm.readyDescription': `Gotowe do importu: ${String(params?.count ?? '')} transakcji`,
        'import.confirm.submit': 'Importuj transakcje',
        'import.confirm.saved': `Zapisano: ${String(params?.count ?? '')}`,
        'import.confirm.success': 'Import zakończony',
        'import.confirm.successDetail': `Zapisano: ${String(params?.saved ?? '')}, pominięto: ${String(params?.duplicates ?? '')}`,
        'import.confirm.failed': 'Import nieudany',
        'import.confirm.partialSuccess': `Częściowo: ${String(params?.saved ?? '')}`,
        'import.confirm.rejectedRow': `Wiersz ${String(params?.row ?? '')} pominięto: ${params?.reason ?? ''}`,
        'import.nav.back': 'Wstecz',
      };
      return map[key] ?? key;
    },
  }),
}));

vi.mock('#features/csv-import/ui/hooks/useImportSubmit', () => ({
  useImportSubmit: mockUseImportSubmit,
}));

vi.mock('#features/csv-import/ui/hooks/useImportWizard', () => ({
  useImportWizard: () => ({
    handlePrevStep: mockHandlePrevStep,
  }),
}));

describe('ImportConfirmStep', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseImportSubmit.mockReturnValue(createMockUseImportSubmitResult());
  });

  describe('idle state', () => {
    it('renders title', () => {
      render(<ImportConfirmStep addTransactions={addTransactions} />);

      expect(screen.getByText('Potwierdzenie importu')).toBeInTheDocument();
    });

    it('renders ready description with importable count', () => {
      render(<ImportConfirmStep addTransactions={addTransactions} />);

      expect(
        screen.getByText('Gotowe do importu: 247 transakcji'),
      ).toBeInTheDocument();
    });

    it('renders submit button', () => {
      render(<ImportConfirmStep addTransactions={addTransactions} />);

      expect(
        screen.getByRole('button', { name: 'Importuj transakcje' }),
      ).toBeInTheDocument();
    });

    it('renders Wstecz button', () => {
      render(<ImportConfirmStep addTransactions={addTransactions} />);

      expect(
        screen.getByRole('button', { name: 'Wstecz' }),
      ).toBeInTheDocument();
    });

    it('calls handleSubmit when submit button clicked', async () => {
      const user = userEvent.setup();
      render(<ImportConfirmStep addTransactions={addTransactions} />);

      await user.click(
        screen.getByRole('button', { name: 'Importuj transakcje' }),
      );

      expect(mockHandleSubmit).toHaveBeenCalledTimes(1);
    });

    it('calls handlePrevStep when Wstecz clicked', async () => {
      const user = userEvent.setup();
      render(<ImportConfirmStep addTransactions={addTransactions} />);

      await user.click(screen.getByText('Wstecz'));

      expect(mockHandlePrevStep).toHaveBeenCalledTimes(1);
    });

    it('disables submit button when canSubmit is false', () => {
      mockUseImportSubmit.mockReturnValue(
        createMockUseImportSubmitResult({ canSubmit: false }),
      );
      render(<ImportConfirmStep addTransactions={addTransactions} />);

      const submitButton = screen.getByRole('button', {
        name: 'Importuj transakcje',
      });
      expect(submitButton).toBeDisabled();
    });
  });

  describe('submitting state', () => {
    beforeEach(() => {
      mockUseImportSubmit.mockReturnValue(
        createMockUseImportSubmitResult({
          progress: {
            totalRows: 247,
            savedRows: 100,
            duplicatesSkipped: 0,
            errors: [],
            rejectedRows: [],
            status: 'submitting',
          },
        }),
      );
    });

    it('shows saved count while writing locally', () => {
      render(<ImportConfirmStep addTransactions={addTransactions} />);

      expect(screen.getByText('Zapisano: 100')).toBeInTheDocument();
    });

    it('disables Wstecz button during submission', () => {
      render(<ImportConfirmStep addTransactions={addTransactions} />);

      const backButton = screen.getByRole('button', { name: 'Wstecz' });
      expect(backButton).toBeDisabled();
    });

    it('does not show submit button during submission', () => {
      render(<ImportConfirmStep addTransactions={addTransactions} />);

      expect(
        screen.queryByRole('button', { name: 'Importuj transakcje' }),
      ).not.toBeInTheDocument();
    });
  });

  describe('completed state', () => {
    beforeEach(() => {
      mockUseImportSubmit.mockReturnValue(
        createMockUseImportSubmitResult({
          progress: {
            totalRows: 247,
            savedRows: 240,
            duplicatesSkipped: 7,
            errors: [],
            rejectedRows: [],
            status: 'completed',
          },
        }),
      );
    });

    it('shows success message', () => {
      render(<ImportConfirmStep addTransactions={addTransactions} />);

      expect(screen.getByText('Import zakończony')).toBeInTheDocument();
    });

    it('shows saved and duplicate counts', () => {
      render(<ImportConfirmStep addTransactions={addTransactions} />);

      expect(
        screen.getByText('Zapisano: 240, pominięto: 7'),
      ).toBeInTheDocument();
    });

    it('shows rejected rows in the completion summary', () => {
      mockUseImportSubmit.mockReturnValue(
        createMockUseImportSubmitResult({
          progress: {
            totalRows: 247,
            savedRows: 240,
            duplicatesSkipped: 6,
            errors: [],
            rejectedRows: [{ rowIndex: 8, reason: 'Needs review' }],
            status: 'completed',
          },
        }),
      );
      render(<ImportConfirmStep addTransactions={addTransactions} />);

      expect(
        screen.getByText('Wiersz 9 pominięto: Needs review'),
      ).toBeInTheDocument();
    });

    it('disables Wstecz button after completion', () => {
      render(<ImportConfirmStep addTransactions={addTransactions} />);

      const backButton = screen.getByRole('button', { name: 'Wstecz' });
      expect(backButton).toBeDisabled();
    });
  });

  describe('failed state', () => {
    beforeEach(() => {
      mockUseImportSubmit.mockReturnValue(
        createMockUseImportSubmitResult({
          progress: {
            totalRows: 247,
            savedRows: 150,
            duplicatesSkipped: 0,
            errors: ['Storage unavailable'],
            rejectedRows: [
              { rowIndex: 3, reason: 'Duplicate row' },
              { rowIndex: 4, reason: 'Duplicate row' },
            ],
            status: 'failed',
          },
        }),
      );
    });

    it('shows failure message', () => {
      render(<ImportConfirmStep addTransactions={addTransactions} />);

      expect(screen.getByText('Import nieudany')).toBeInTheDocument();
    });

    it('shows error messages', () => {
      render(<ImportConfirmStep addTransactions={addTransactions} />);

      expect(screen.getByText('Storage unavailable')).toBeInTheDocument();
      expect(
        screen.getByText('Wiersz 4 pominięto: Duplicate row'),
      ).toBeInTheDocument();
      expect(
        screen.getByText('Wiersz 5 pominięto: Duplicate row'),
      ).toBeInTheDocument();
    });

    it('shows partial success info', () => {
      render(<ImportConfirmStep addTransactions={addTransactions} />);

      expect(screen.getByText('Częściowo: 150')).toBeInTheDocument();
    });

    it('shows submit button for retry', () => {
      render(<ImportConfirmStep addTransactions={addTransactions} />);

      expect(
        screen.getByRole('button', { name: 'Importuj transakcje' }),
      ).toBeInTheDocument();
    });

    it('enables Wstecz button on failure', () => {
      render(<ImportConfirmStep addTransactions={addTransactions} />);

      const backButton = screen.getByRole('button', { name: 'Wstecz' });
      expect(backButton).not.toBeDisabled();
    });
  });
});
