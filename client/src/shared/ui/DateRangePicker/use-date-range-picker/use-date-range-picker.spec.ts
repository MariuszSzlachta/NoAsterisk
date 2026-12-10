import type { DateRange } from 'react-day-picker';
import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { DateRangePreset } from '#shared/ui/DateRangePicker/presets';
import { useDateRangePicker } from '#shared/ui/DateRangePicker/use-date-range-picker';

describe('useDateRangePicker', () => {
  it('keeps calendar selection in draft until confirmation', () => {
    const onSelect = vi.fn<(range: DateRange | undefined) => void>();
    const selected = { from: new Date(2026, 6, 1), to: new Date(2026, 6, 10) };
    const { result } = renderHook(() =>
      useDateRangePicker({ selected, onSelect, presets: [] }),
    );
    const draft = { from: new Date(2026, 6, 2), to: new Date(2026, 6, 12) };

    act(() => {
      result.current.handleOpenChange(true);
      result.current.handleCalendarSelect(draft);
    });

    expect(onSelect).not.toHaveBeenCalled();
    expect(result.current.draft).toEqual(draft);
    expect(result.current.isRangeComplete).toBe(true);

    act(() => {
      result.current.handleConfirm();
    });

    expect(onSelect).toHaveBeenCalledWith(draft);
    expect(result.current.open).toBe(false);
  });

  it('selects a preset immediately and closes the popover', () => {
    const onSelect = vi.fn<(range: DateRange | undefined) => void>();
    const presetRange = {
      from: new Date(2026, 6, 1),
      to: new Date(2026, 6, 7),
    };
    const presets: readonly DateRangePreset[] = [
      { label: 'Preset', range: () => presetRange },
    ];
    const { result } = renderHook(() =>
      useDateRangePicker({ selected: undefined, onSelect, presets }),
    );

    act(() => {
      result.current.handleOpenChange(true);
      result.current.presetActions[0]?.onClick();
    });

    expect(onSelect).toHaveBeenCalledWith(presetRange);
    expect(result.current.open).toBe(false);
  });

  it('clears the selection and draft in order', () => {
    const onSelect = vi.fn<(range: DateRange | undefined) => void>();
    const selected = { from: new Date(2026, 6, 1) };
    const { result } = renderHook(() =>
      useDateRangePicker({ selected, onSelect, presets: [] }),
    );

    act(() => {
      result.current.handleOpenChange(true);
      result.current.handleClear();
    });

    expect(onSelect).toHaveBeenCalledWith(undefined);
    expect(result.current.draft).toBeUndefined();
    expect(result.current.hasDraft).toBe(false);
    expect(result.current.open).toBe(false);
  });
});
