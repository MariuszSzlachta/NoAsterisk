import { describe, it, expect } from 'vitest';
import { assertSameCurrency } from '#domain/transaction/assert-same-currency';
import { Money } from '#domain/transaction/money.vo';
describe('assertSameCurrency', () => {
  it('permits arithmetic on normalized equivalent currencies', () => {
    expect(() => {
      assertSameCurrency(Money.of(1, 'pln'), Money.of(2, 'PLN'));
    }).not.toThrow();
  });
  it('rejects mixed currencies before an arithmetic operation', () => {
    expect(() => {
      assertSameCurrency(Money.of(1, 'PLN'), Money.of(2, 'EUR'));
    }).toThrow('Currency mismatch: PLN vs EUR');
  });
});
