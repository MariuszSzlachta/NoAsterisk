import type { DateRange } from 'react-day-picker';

interface CalendarSingleProps {
  readonly mode: 'single';
  readonly selected?: Date;
  readonly onSelect?: (date: Date | undefined) => void;
  readonly disabled?: (date: Date) => boolean;
  readonly className?: string;
  readonly numberOfMonths?: number;
}

interface CalendarRangeProps {
  readonly mode: 'range';
  readonly selected?: DateRange;
  readonly onSelect?: (range: DateRange | undefined) => void;
  readonly disabled?: (date: Date) => boolean;
  readonly className?: string;
  readonly numberOfMonths?: number;
}

export type CalendarProps = CalendarSingleProps | CalendarRangeProps;
