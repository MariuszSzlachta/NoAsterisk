type Translate = (key: string) => string;

export const localizeMonthLabel = (
  value: string | number,
  translate: Translate,
): string | number => {
  if (typeof value !== 'string' || !value.startsWith('months.')) {
    return value;
  }

  const [monthKey, year] = value.split(':');
  if (monthKey === undefined || monthKey.length === 0) {
    return value;
  }

  const localizedMonth = translate(monthKey);
  return year ? `${localizedMonth}:${year}` : localizedMonth;
};
