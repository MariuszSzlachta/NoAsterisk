import type { RecentTransactionVM } from '#features/dashboard-widgets/model/types';

type Direction = RecentTransactionVM['direction'];

export const DIRECTION_AMOUNT_CLASS: Readonly<Record<Direction, string>> = {
  income: 'text-income',
  expense: 'text-expense',
};
