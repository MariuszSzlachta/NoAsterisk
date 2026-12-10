import { createSeededBudgetRecords } from '#app/dev-seed/seed-budgets/create-seeded-budget-records';
import { createSeededTransactions } from '#app/dev-seed/seed-budgets/create-seeded-transactions';
import { isBudgetRecord, type BudgetRecord } from '#features/budgets';
import {
  isStoredTransaction,
  type StoredTransaction,
} from '#features/transactions';
import { TRANSACTIONS_COLLECTION } from '#shared/adapters/persistence/ports';
import { encryptedPersistence } from '#shared/adapters/persistence/session';

export const seedBudgets = async (): Promise<void> => {
  const now = new Date();
  const budgetRepository = encryptedPersistence.repository<BudgetRecord>(
    'budgets',
    isBudgetRecord,
    (record) => record.id,
  );
  const transactionRepository =
    encryptedPersistence.repository<StoredTransaction>(
      TRANSACTIONS_COLLECTION,
      isStoredTransaction,
      (record) => record.id,
    );

  if (!encryptedPersistence.isUnlocked()) {
    throw new Error('Unlock the local vault before seeding development data');
  }

  const existingTransactions = await transactionRepository.getAll();
  const cleaned = existingTransactions.filter(
    (tx) => !tx.id.startsWith('tx-b-'),
  );
  const seededBudgets = createSeededBudgetRecords();
  const seededTransactions = createSeededTransactions(now);
  await budgetRepository.replace(seededBudgets);
  await transactionRepository.replace([...cleaned, ...seededTransactions]);

  console.log(
    `✅ Seeded ${String(seededBudgets.length)} budgets + ${String(seededTransactions.length)} transactions.`,
  );
};

// Auto-run when pasted in console
declare global {
  interface Window {
    readonly seedBudgets: () => Promise<void>;
  }
}

if (typeof window !== 'undefined') {
  Object.defineProperty(window, 'seedBudgets', {
    configurable: true,
    enumerable: true,
    value: seedBudgets,
    writable: true,
  });
}
