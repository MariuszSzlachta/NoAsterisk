import { CALENDAR_CLASS_PREFIX } from '#shared/ui/Calendar/calendar-class-prefix';

export const getCalendarClassName = (className: string | undefined): string =>
  [CALENDAR_CLASS_PREFIX, className].filter(Boolean).join(' ');
