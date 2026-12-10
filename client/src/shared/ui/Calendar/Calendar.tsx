import { DayPicker } from 'react-day-picker';
import { pl } from 'date-fns/locale';

import { getCalendarClassName } from '#shared/ui/Calendar/get-calendar-class-name';
import type { CalendarProps } from '#shared/ui/Calendar/types';

import './calendar.css';

// ─── Component ───────────────────────────────────────────────────

export const Calendar = (props: CalendarProps): React.JSX.Element => {
  const calendarClassName = getCalendarClassName(props.className);

  const sharedProps = {
    disabled: props.disabled,
    locale: pl,
    numberOfMonths: props.numberOfMonths,
    showOutsideDays: true,
    className: calendarClassName,
  };

  if (props.mode === 'range') {
    return (
      <DayPicker
        mode="range"
        weekStartsOn={1}
        selected={props.selected}
        onSelect={props.onSelect}
        {...sharedProps}
      />
    );
  }

  return (
    <DayPicker
      mode="single"
      weekStartsOn={1}
      selected={props.selected}
      onSelect={props.onSelect}
      {...sharedProps}
    />
  );
};
