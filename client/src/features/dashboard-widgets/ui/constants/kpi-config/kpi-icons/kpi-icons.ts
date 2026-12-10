import React, { type ReactNode } from 'react';
import { DollarSign, TrendingDown, TrendingUp, Wallet } from 'lucide-react';

import type { KpiId } from '#features/dashboard-widgets/model/types';

export const KPI_ICONS: Record<KpiId, ReactNode> = {
  balance: React.createElement(Wallet, { size: 16 }),
  income: React.createElement(TrendingUp, { size: 16 }),
  expenses: React.createElement(TrendingDown, { size: 16 }),
  savings: React.createElement(DollarSign, { size: 16 }),
};
