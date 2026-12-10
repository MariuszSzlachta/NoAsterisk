import type { CreateTransactionFormValues } from '#model/transaction';

import type { DemoSeedInput } from '#features/admin/model/demoSeedSchema';
import { demoTransactionSamples } from '#features/admin/model/demoTransactionSamples';

export const createDemoTransactionForms = ({
  year,
  month,
  count,
}: DemoSeedInput): readonly CreateTransactionFormValues[] => {
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const datePrefix = `${String(year)}-${String(month).padStart(2, '0')}`;

  return demoTransactionSamples
    .slice(0, count)
    .map(({ title, amount }, index) => {
      const day =
        1 + Math.floor((index * (lastDay - 1)) / Math.max(count - 1, 1));

      return {
        title,
        amount,
        date: `${datePrefix}-${String(day).padStart(2, '0')}`,
        type: Number(amount) < 0 ? 'expense' : 'income',
        categoryId: '',
      };
    });
};
