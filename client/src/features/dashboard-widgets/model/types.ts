import type { CategoryInfo } from '#model/category/types';
import type { StoredTransaction } from '#model/transaction/types';

import type { ReactNode } from '#shared/types/react-node';

// --- DTO types (API response shapes) ---

export type KpiId = 'balance' | 'income' | 'expenses' | 'savings';

export interface KpiDto {
  readonly id: KpiId;
  readonly label: string;
  readonly value: string;
  readonly deltaPercent?: string;
  readonly trend?: 'up' | 'down' | 'neutral';
  readonly tooltip?: string;
}

export interface BudgetDto {
  readonly label: string;
  readonly spent: number;
  readonly limit: number;
  readonly color: string;
}

export interface BudgetProgressSources {
  readonly budgets: ReadonlyArray<DashboardBudgetRecord>;
  readonly categories: ReadonlyArray<CategoryInfo>;
  readonly transactions: ReadonlyArray<StoredTransaction>;
}

export interface DashboardBudgetRecord {
  readonly id: string;
  readonly name: string;
  readonly budgetType: 'standard' | 'savings';
  readonly isArchived: boolean;
  readonly limitAmount: number;
  readonly color: string;
}

export interface RecentTransactionDto {
  readonly id: string;
  readonly merchant: string;
  readonly category: string;
  readonly date: string;
  readonly amount: string;
  readonly direction: 'income' | 'expense';
}

// --- ViewModel types (UI-ready) ---

export interface KpiItemVM {
  readonly label: string;
  readonly value: string;
  readonly icon: ReactNode;
  readonly delta?: string;
  readonly trend?: 'up' | 'down' | 'neutral';
  readonly invertColor?: boolean;
  readonly tooltip?: string;
  readonly iconHref?: string;
  readonly iconTooltip?: string;
}

export interface KpiMapConfig {
  readonly icon: ReactNode;
  readonly iconHref?: string;
  readonly iconTooltip?: string;
  readonly invertColor?: boolean;
}

export interface RecentTransactionVM {
  readonly id: string;
  readonly merchant: string;
  readonly category: string;
  readonly categoryColor: string;
  readonly date: string;
  readonly amount: string;
  readonly direction: 'income' | 'expense';
}

export interface BudgetItemVM {
  readonly label: string;
  readonly spent: number;
  readonly limit: number;
  readonly color: string;
}
