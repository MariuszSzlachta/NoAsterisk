import { useState, type ChangeEvent, type SubmitEvent } from 'react';
import { useTranslation } from 'react-i18next';
import {
  mapFormValuesToStored,
  type StoredTransaction,
} from '#model/transaction';

import { createDemoTransactionForms } from '#features/admin/model/createDemoTransactionForms';
import { demoSeedSchema } from '#features/admin/model/demoSeedSchema';
import type { SelectOption } from '#shared/ui/Select';

type SeedStatus =
  | { readonly kind: 'idle' | 'saving' | 'error' }
  | { readonly kind: 'success'; readonly count: number };

interface DemoTransactionsTabState {
  readonly month: string;
  readonly year: string;
  readonly count: string;
  readonly monthOptions: readonly SelectOption[];
  readonly canSubmit: boolean;
  readonly status: SeedStatus;
  readonly changeMonth: (value: string) => void;
  readonly changeYear: (event: ChangeEvent<HTMLInputElement>) => void;
  readonly changeCount: (event: ChangeEvent<HTMLInputElement>) => void;
  readonly submit: (event: SubmitEvent<HTMLFormElement>) => void;
}

export const useDemoTransactionsTab = (
  saveTransactions: (
    transactions: ReadonlyArray<StoredTransaction>,
  ) => Promise<void>,
): DemoTransactionsTabState => {
  const { i18n } = useTranslation();
  const [month, setMonth] = useState(() => String(new Date().getMonth() + 1));
  const [year, setYear] = useState(() => String(new Date().getFullYear()));
  const [count, setCount] = useState('30');
  const [status, setStatus] = useState<SeedStatus>({ kind: 'idle' });
  const monthFormat = new Intl.DateTimeFormat(i18n.language, {
    month: 'long',
    timeZone: 'UTC',
  });
  const monthOptions = Array.from({ length: 12 }, (_, index) => ({
    value: String(index + 1),
    label: monthFormat.format(new Date(Date.UTC(2000, index, 1))),
  }));
  const input = demoSeedSchema.safeParse({
    year: Number(year),
    month: Number(month),
    count: Number(count),
  });

  const changeYear = (event: ChangeEvent<HTMLInputElement>): void => {
    setYear(event.currentTarget.value);
  };
  const changeCount = (event: ChangeEvent<HTMLInputElement>): void => {
    setCount(event.currentTarget.value);
  };

  const submit = (event: SubmitEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (status.kind === 'saving' || !input.success) {
      return;
    }

    setStatus({ kind: 'saving' });
    void (async () => {
      try {
        const batchId = crypto.randomUUID();
        const rows = createDemoTransactionForms(input.data).map((values) => ({
          ...mapFormValuesToStored(values),
          batchId,
        }));
        await saveTransactions(rows);
        setStatus({ kind: 'success', count: rows.length });
      } catch {
        setStatus({ kind: 'error' });
      }
    })();
  };

  return {
    month,
    year,
    count,
    monthOptions,
    status,
    canSubmit: input.success && status.kind !== 'saving',
    changeMonth: setMonth,
    changeYear,
    changeCount,
    submit,
  };
};
