export const validateType = (type: string): string | undefined => {
  if (type !== 'income' && type !== 'expense') {
    return 'Wybierz typ transakcji';
  }

  return undefined;
};
