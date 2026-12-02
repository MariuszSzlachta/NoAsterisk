export const addCalendarMonths = (date: string, months: number): string => {
  const start = new Date(`${date}T00:00:00.000Z`);
  const target = new Date(start);
  target.setUTCDate(1);
  target.setUTCMonth(start.getUTCMonth() + months);
  const endOfTarget = new Date(target);
  endOfTarget.setUTCMonth(target.getUTCMonth() + 1, 0);
  target.setUTCDate(Math.min(start.getUTCDate(), endOfTarget.getUTCDate()));
  return target.toISOString().slice(0, 10);
};
