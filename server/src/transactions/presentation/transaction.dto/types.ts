import type { z } from 'zod';

import type { createTransactionDtoSchema } from '@transactions/presentation/transaction.dto/create-transaction-dto';
import type { transactionQueryDtoSchema } from '@transactions/presentation/transaction.dto/transaction-query-dto';
import type { updateTransactionDtoSchema } from '@transactions/presentation/transaction.dto/update-transaction-dto';

export type CreateTransactionDto = z.infer<typeof createTransactionDtoSchema>;
export type UpdateTransactionDto = z.infer<typeof updateTransactionDtoSchema>;
export type TransactionQueryDto = z.infer<typeof transactionQueryDtoSchema>;
