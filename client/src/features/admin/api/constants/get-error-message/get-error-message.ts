export const getErrorMessage = (error: Error | null): string | undefined =>
  error?.message;
