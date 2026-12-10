export const formatSyncDate = (isoDate: string): string => {
  const date = new Date(isoDate);
  const pad = (n: number): string => String(n).padStart(2, '0');
  return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${String(date.getFullYear())}, ${pad(date.getHours())}:${pad(date.getMinutes())}`;
};
