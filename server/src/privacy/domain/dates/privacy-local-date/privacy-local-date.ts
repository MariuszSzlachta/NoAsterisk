import { privacyDateFormat } from '@privacy/domain/constants/privacy-date-format';

export const privacyLocalDate = (timestamp: string): string =>
  privacyDateFormat.format(new Date(timestamp));
