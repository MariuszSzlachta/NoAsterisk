import { fireEvent, render, screen } from '@testing-library/react';
import type { StoredTransaction } from '#model/transaction';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useDemoTransactionsTab } from '#features/admin/ui/hooks/useDemoTransactionsTab/useDemoTransactionsTab';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ i18n: { language: 'en' } }),
}));

afterEach(() => {
  vi.unstubAllGlobals();
});

interface DemoTransactionsFormProps {
  readonly saveTransactions: (
    transactions: ReadonlyArray<StoredTransaction>,
  ) => Promise<void>;
}

const DemoTransactionsForm = ({
  saveTransactions,
}: DemoTransactionsFormProps): React.JSX.Element => {
  const state = useDemoTransactionsTab(saveTransactions);

  return (
    <form onSubmit={state.submit}>
      <label>
        Count
        <input value={state.count} onChange={state.changeCount} />
      </label>
      <button type="submit" disabled={!state.canSubmit}>
        Generate
      </button>
      {state.status.kind === 'success' && (
        <output role="status">{state.status.count}</output>
      )}
    </form>
  );
};

describe('useDemoTransactionsTab', () => {
  it('saves the requested number of rows with a shared batch id', async () => {
    vi.stubGlobal('crypto', {
      randomUUID: vi.fn<() => string>(() => 'batch-1'),
    });
    const saveTransactions = vi.fn<
      (transactions: ReadonlyArray<StoredTransaction>) => Promise<void>
    >(() => Promise.resolve());
    render(<DemoTransactionsForm saveTransactions={saveTransactions} />);

    fireEvent.change(screen.getByLabelText('Count'), {
      target: { value: '2' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Generate' }));

    expect(await screen.findByRole('status')).toHaveTextContent('2');
    expect(saveTransactions).toHaveBeenCalledOnce();
    expect(saveTransactions.mock.calls[0]?.[0]).toHaveLength(2);
    expect(saveTransactions.mock.calls[0]?.[0][0]?.batchId).toBe('batch-1');
    expect(saveTransactions.mock.calls[0]?.[0][1]?.batchId).toBe('batch-1');
  });
});
