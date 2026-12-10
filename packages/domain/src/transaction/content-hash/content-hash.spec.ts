import { describe, it, expect } from 'vitest';
import { computeContentHashInput } from '#domain/transaction/content-hash';
describe('computeContentHashInput', () => {
  it('preserves the account, ISO date, signed amount and original title in protocol order', () => {
    expect(
      computeContentHashInput({
        accountId: 'account-1',
        date: '2026-12-02',
        amount: -12.5,
        title: '  Kawa | Łódź  ',
      }),
    ).toBe('account-1|2026-12-02|-12.5|  Kawa | Łódź  ');
  });
  it('keeps otherwise identical transactions on different accounts distinct', () => {
    const transaction = { date: '2026-12-02', amount: 0, title: '' };
    expect(
      computeContentHashInput({ ...transaction, accountId: 'first' }),
    ).not.toBe(
      computeContentHashInput({ ...transaction, accountId: 'second' }),
    );
  });
});
