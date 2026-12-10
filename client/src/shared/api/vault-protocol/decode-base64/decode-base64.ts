export const decodeBase64OrThrow = (value: string, message: string): string => {
  try {
    return atob(value);
  } catch {
    throw new Error(message);
  }
};
