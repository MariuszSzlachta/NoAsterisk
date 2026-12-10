// ═══════════════════════════════════════════════════════════════════
// Transactions Feature — Create Transaction Types
// ═══════════════════════════════════════════════════════════════════

// ─── Form Values ─────────────────────────────────────────────────

import type { CreateTransactionFormValues as TransactionFormValues } from '#model/transaction';

export type CreateTransactionFormValues = TransactionFormValues;

export type CreateTransactionCandidate = Omit<
  CreateTransactionFormValues,
  'type'
> & {
  readonly type: string;
};

// ─── Validation Errors ───────────────────────────────────────────

export interface CreateTransactionErrors {
  readonly title?: string;
  readonly amount?: string;
  readonly date?: string;
  readonly type?: string;
}
