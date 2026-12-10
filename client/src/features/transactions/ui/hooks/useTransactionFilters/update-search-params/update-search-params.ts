export const updateSearchParams = (
  current: URLSearchParams,
  updates: Readonly<Record<string, string | undefined>>,
): URLSearchParams => {
  const next = new URLSearchParams(current);
  for (const [key, value] of Object.entries(updates)) {
    if (value !== undefined && value !== '') {
      next.set(key, value);
    } else {
      next.delete(key);
    }
  }
  return next;
};
