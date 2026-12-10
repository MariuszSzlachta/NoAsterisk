import type { SplitTransactionDescription } from '#features/transactions/model/transformers/split-transaction-description/types';
import { transactionTitleSeparatorsPattern } from '#features/transactions/model/transformers/title-separators';

export const splitTransactionDescription = (
  raw: string,
): SplitTransactionDescription => {
  const match = transactionTitleSeparatorsPattern.exec(raw);

  if (!match) {
    return { merchant: raw.trim(), description: '' };
  }

  const merchant = raw.slice(0, match.index).trim();
  const description = raw.slice(match.index + match[0].length).trim();

  return {
    merchant: merchant || raw.trim(),
    description,
  };
};
