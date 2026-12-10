import type { DateRange } from 'react-day-picker';

export interface DateRangePreset {
  readonly label: string;
  readonly range: () => DateRange;
}
