export const createFutureDatePredicate =
  (today: Date): ((date: Date) => boolean) =>
  (date) =>
    date > today;
