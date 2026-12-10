import type { TransactionCommandType } from '@transactions/application/commands/transaction-command-type-map';

export interface UpdateTransactionCommand {
  readonly id: string;
  readonly workspaceId: string;
  readonly amount?: number;
  readonly currency?: string;
  readonly type?: TransactionCommandType;
  readonly categoryIds?: readonly string[];
  readonly description?: string;
  readonly date?: Date;
}
