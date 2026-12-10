import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { DatePicker } from '#shared/ui/DatePicker';

describe('DatePicker', () => {
  it('formats the selected date and announces validation errors', () => {
    const onChange = vi.fn<(value: string) => void>();
    render(
      <DatePicker
        value="2026-06-26"
        onChange={onChange}
        label="Data transakcji"
        error="Wybierz prawidłową datę"
      />,
    );

    expect(
      screen.getByRole('button', { name: 'Data transakcji' }),
    ).toHaveTextContent('26.06.2026');
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Wybierz prawidłową datę',
    );
  });
});
