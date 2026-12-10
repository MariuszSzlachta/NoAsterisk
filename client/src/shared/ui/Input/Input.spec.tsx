import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Input } from '#shared/ui/Input';

describe('Input', () => {
  it('associates the label and announces the validation error', () => {
    render(<Input label="Kwota" error="Wprowadź poprawną kwotę" />);

    expect(screen.getByLabelText('Kwota')).toHaveAttribute(
      'aria-invalid',
      'true',
    );
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Wprowadź poprawną kwotę',
    );
  });
});
