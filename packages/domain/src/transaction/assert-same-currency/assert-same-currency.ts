import { DomainError } from '#domain/shared/domain-error';
import type { Money } from '#domain/transaction/money.vo';
export const assertSameCurrency = (money: Money, other: Money): void => {
  if (money.currency !== other.currency) {
    throw new DomainError(
      `Currency mismatch: ${money.currency} vs ${other.currency}`,
    );
  }
};
