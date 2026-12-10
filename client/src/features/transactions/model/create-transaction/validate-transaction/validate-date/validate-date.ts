/** Compares ISO date strings directly so local timezone boundaries do not shift dates. */
export const validateDate = (date: string): string | undefined => {
  if (!date) {
    return 'Data jest wymagana';
  }

  const dateObj = new Date(date);
  if (Number.isNaN(dateObj.getTime())) {
    return 'Nieprawidłowa data';
  }

  const todayStr = new Date().toISOString().slice(0, 10);
  if (date > todayStr) {
    return 'Data nie może być z przyszłości';
  }

  return undefined;
};
