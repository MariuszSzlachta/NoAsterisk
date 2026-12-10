import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { DetectionChip } from '#features/csv-import/ui/DetectionChip';

describe('DetectionChip', () => {
  it('renders the detected label and value', () => {
    render(
      <DetectionChip
        icon={<span aria-hidden="true">CSV</span>}
        label="Encoding"
        value="UTF-8"
      />,
    );

    expect(screen.getByText('Encoding')).toBeInTheDocument();
    expect(screen.getByText('UTF-8')).toBeInTheDocument();
  });
});
