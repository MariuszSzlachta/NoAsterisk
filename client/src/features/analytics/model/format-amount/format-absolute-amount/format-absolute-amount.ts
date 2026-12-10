/** Formats an absolute amount using Polish locale and currency suffix. */
export const formatAbsoluteAmount = (amount: number): string => {
  const formatted = Math.abs(amount).toLocaleString('pl-PL', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${formatted} zł`;
};
