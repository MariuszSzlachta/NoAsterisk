import type { CreateTransactionFormValues } from '#model/transaction';

import { demoTransactionSamples } from '#features/admin/model/demoTransactionSamples';
import type { DemoSeedInput } from '#features/admin/model/demoSeedSchema';

export const createDemoTransactionForms = (
  { year, month, count }: DemoSeedInput,
): readonly CreateTransactionFormValues[] => {
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const datePrefix = `${year}-${String(month).padStart(2, '0')}`;

  return demoTransactionSamples.slice(0, count).map(({ title, amount }, index) => {
    const day = 1 + Math.floor(index * (lastDay - 1) / Math.max(count - 1, 1));

    return {
      title,
      amount,
      date: `${datePrefix}-${String(day).padStart(2, '0')}`,
      type: Number(amount) < 0 ? 'expense' : 'income',
      categoryId: '',
    };
  });
};
