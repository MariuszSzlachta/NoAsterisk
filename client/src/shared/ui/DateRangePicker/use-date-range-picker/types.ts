import type { DateRange } from 'react-day-picker';

export interface DateRangePresetAction {
  readonly label: string;
  readonly onClick: () => void;
}

export interface DateRangePickerState {
  readonly open: boolean;
  readonly draft: DateRange | undefined;
  readonly hasDraft: boolean;
  readonly isRangeComplete: boolean;
  readonly presetActions: readonly DateRangePresetAction[];
  readonly handleOpenChange: (nextOpen: boolean) => void;
  readonly handleCalendarSelect: (range: DateRange | undefined) => void;
  readonly handleConfirm: () => void;
  readonly handleClear: () => void;
}
