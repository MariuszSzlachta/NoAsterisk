import type { StoredTransaction } from '#model/transaction/types';

import { computeDelta } from '#features/dashboard-widgets/api/useKpiQuery/compute-delta/compute-delta';
import { computeTrend } from '#features/dashboard-widgets/api/useKpiQuery/compute-trend/compute-trend';
import type { KpiDto } from '#features/dashboard-widgets/api/useKpiQuery/types';
import { formatAmount } from '#features/dashboard-widgets/model/transformers';
import type { QueryState } from '#shared/api';

// ─── Hook ────────────────────────────────────────────────────────

export const useKpiQuery = (
  transactions: ReadonlyArray<StoredTransaction>,
): QueryState<readonly KpiDto[]> => {
  const now = new Date();
  const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1)
    .toISOString()
    .slice(0, 10);
  const currentMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    .toISOString()
    .slice(0, 10);

  const prevMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    .toISOString()
    .slice(0, 10);
  const prevMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0)
    .toISOString()
    .slice(0, 10);

  const currentMonth = transactions.filter(
    (tx) => tx.date >= currentMonthStart && tx.date <= currentMonthEnd,
  );
  const previousMonth = transactions.filter(
    (tx) => tx.date >= prevMonthStart && tx.date <= prevMonthEnd,
  );

  const income = currentMonth
    .filter((tx) => tx.amount > 0)
    .reduce((sum, tx) => sum + tx.amount, 0);
  const expenses = Math.abs(
    currentMonth
      .filter((tx) => tx.amount < 0)
      .reduce((sum, tx) => sum + tx.amount, 0),
  );
  const balance = transactions.reduce((sum, tx) => sum + tx.amount, 0);
  const savings = income - expenses;

  const prevIncome = previousMonth
    .filter((tx) => tx.amount > 0)
    .reduce((sum, tx) => sum + tx.amount, 0);
  const prevExpenses = Math.abs(
    previousMonth
      .filter((tx) => tx.amount < 0)
      .reduce((sum, tx) => sum + tx.amount, 0),
  );
  const prevBalance = transactions
    .filter((tx) => tx.date <= prevMonthEnd)
    .reduce((sum, tx) => sum + tx.amount, 0);
  const prevSavings = prevIncome - prevExpenses;

  const data: readonly KpiDto[] = [
    {
      id: 'balance',
      label: 'Saldo',
      value: formatAmount(balance),
      deltaPercent: computeDelta(balance, prevBalance),
      trend: computeTrend(balance, prevBalance),
      tooltip:
        'Suma wszystkich środków na kontach. Zmiana procentowa vs poprzedni miesiąc.',
    },
    {
      id: 'income',
      label: 'Przychody',
      value: formatAmount(income),
      deltaPercent: computeDelta(income, prevIncome),
      trend: computeTrend(income, prevIncome),
      tooltip:
        'Łączne wpływy w bieżącym miesiącu (wynagrodzenie, przelewy przychodzące).',
    },
    {
      id: 'expenses',
      label: 'Wydatki',
      value: formatAmount(expenses),
      deltaPercent: computeDelta(expenses, prevExpenses),
      trend: computeTrend(expenses, prevExpenses),
      tooltip:
        'Suma wydatków w bieżącym miesiącu. Wzrost oznacza większe wydatki niż wcześniej.',
    },
    {
      id: 'savings',
      label: 'Oszczędności',
      value: formatAmount(savings),
      deltaPercent: computeDelta(savings, prevSavings),
      trend: computeTrend(savings, prevSavings),
      tooltip: 'Różnica między przychodami a wydatkami w tym miesiącu.',
    },
  ];

  return { status: 'loaded', data };
};
