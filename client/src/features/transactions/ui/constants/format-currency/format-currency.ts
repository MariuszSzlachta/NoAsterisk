import { currencyFormatterCache } from '#features/transactions/ui/constants/currency-formatter-cache';

export const formatCurrency = (amount: number, currency: string): string => {
  const cachedFormatter = currencyFormatterCache.get(currency);
  if (cachedFormatter) {
    return cachedFormatter.format(amount);
  }

  const formatter = new Intl.NumberFormat('pl-PL', {
    style: 'currency',
    currency,
    signDisplay: 'always',
  });
  currencyFormatterCache.set(currency, formatter);

  return formatter.format(amount);
};
