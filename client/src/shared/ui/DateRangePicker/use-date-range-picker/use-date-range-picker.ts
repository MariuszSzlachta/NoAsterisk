import { useState } from 'react';
import type { DateRange } from 'react-day-picker';

import type { DateRangePreset } from '#shared/ui/DateRangePicker/presets';
import type { DateRangePickerState } from '#shared/ui/DateRangePicker/use-date-range-picker/types';

interface UseDateRangePickerOptions {
  readonly selected: DateRange | undefined;
  readonly onSelect: (range: DateRange | undefined) => void;
  readonly presets: readonly DateRangePreset[];
}

export const useDateRangePicker = ({
  selected,
  onSelect,
  presets,
}: UseDateRangePickerOptions): DateRangePickerState => {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<DateRange | undefined>(selected);

  const handleOpenChange = (nextOpen: boolean): void => {
    if (nextOpen) {
      setDraft(selected);
    }

    setOpen(nextOpen);
  };

  const handlePresetClick = (preset: DateRangePreset): void => {
    onSelect(preset.range());
    setOpen(false);
  };

  const handleCalendarSelect = (range: DateRange | undefined): void => {
    setDraft(range);
  };

  const handleConfirm = (): void => {
    onSelect(draft);
    setOpen(false);
  };

  const handleClear = (): void => {
    onSelect(undefined);
    setDraft(undefined);
    setOpen(false);
  };

  const presetActions = presets.map((preset) => ({
    label: preset.label,
    onClick: (): void => {
      handlePresetClick(preset);
    },
  }));

  return {
    open,
    draft,
    hasDraft: draft?.from !== undefined,
    isRangeComplete: draft?.from !== undefined && draft.to !== undefined,
    presetActions,
    handleOpenChange,
    handleCalendarSelect,
    handleConfirm,
    handleClear,
  };
};
