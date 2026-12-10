import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { RuleItem } from '#features/user-settings/ui/SecuritySection/RuleItem/RuleItem';

describe('RuleItem', () => {
  it('renders the label for a passed rule', () => {
    render(<RuleItem label="At least 12 characters" passed />);

    expect(screen.getByText('At least 12 characters')).toHaveClass(
      'text-income',
    );
  });

  it('renders the label for a rule that has not passed', () => {
    render(<RuleItem label="Contains a number" passed={false} />);

    expect(screen.getByText('Contains a number')).toHaveClass(
      'text-muted-foreground',
    );
  });
});
