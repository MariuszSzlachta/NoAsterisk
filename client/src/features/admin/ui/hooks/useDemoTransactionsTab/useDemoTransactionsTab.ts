import { useRef, useState } from 'react';
import type { ChangeEvent, SubmitEvent } from 'react';
import { useTranslation } from 'react-i18next';

import { createDemoTransactionForms } from '#features/admin/model/createDemoTransactionForms';
import { demoSeedSchema } from '#features/admin/model/demoSeedSchema';
import { mapFormValuesToStored, useTransactionsStore } from '#model/transaction';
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
  readonly submit: (event: SubmitEvent<HTMLFormElement>) => Promise<void>;
}

export const useDemoTransactionsTab = (): DemoTransactionsTabState => {
  const { i18n } = useTranslation();
  const [month, setMonth] = useState(() => String(new Date().getMonth() + 1));
  const [year, setYear] = useState(() => String(new Date().getFullYear()));
  const [count, setCount] = useState('30');
  const [status, setStatus] = useState<SeedStatus>({ kind: 'idle' });
  const saving = useRef(false);
  const saveTransactions = useTransactionsStore((state) => state.saveTransactions);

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

  const changeYear = (event: ChangeEvent<HTMLInputElement>): void =>
    setYear(event.currentTarget.value);
  const changeCount = (event: ChangeEvent<HTMLInputElement>): void =>
    setCount(event.currentTarget.value);

  const submit = async (event: SubmitEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (saving.current || !input.success) return;

    saving.current = true;
    setStatus({ kind: 'saving' });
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
    } finally {
      saving.current = false;
    }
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
