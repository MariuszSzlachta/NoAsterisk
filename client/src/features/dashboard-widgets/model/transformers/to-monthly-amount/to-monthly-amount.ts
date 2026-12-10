export const toMonthlyAmount = (amount: number, cycle: string): number =>
  cycle === 'yearly' ? amount / 12 : amount;
