import { privacyClockFormat } from '@privacy/domain/constants/privacy-clock-format';

export const privacyLocalMidnight = (date: string): Date => {
  const utcMidnight = new Date(`${date}T00:00:00.000Z`);
  // Warsaw's clock changes occur after both local midnight and 00:00 UTC.
  const clockAtUtcMidnight = privacyClockFormat.format(utcMidnight);
  const offsetMs =
    Date.parse(`${date}T${clockAtUtcMidnight}Z`) - utcMidnight.getTime();
  return new Date(utcMidnight.getTime() - offsetMs);
};
