import { privacyDateFormat } from '@privacy/domain/constants/privacy-date-format';

export const privacyClockFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: privacyDateFormat.resolvedOptions().timeZone,
  hourCycle: 'h23',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});
