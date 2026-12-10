export const getRateColor = (rate: number): string => {
  if (rate >= 20) {
    return 'var(--income)';
  }

  if (rate >= 10) {
    return 'var(--warning)';
  }

  return 'var(--expense)';
};
