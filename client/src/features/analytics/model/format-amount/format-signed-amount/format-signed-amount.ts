/** Formats a signed amount using Polish locale and currency suffix. */
export const formatSignedAmount = (amount: number): string => {
  const formatted = amount.toLocaleString('pl-PL', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${formatted} zł`;
};
