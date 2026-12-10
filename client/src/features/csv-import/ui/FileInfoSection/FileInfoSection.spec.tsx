import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { FileInfoSection } from '#features/csv-import/ui/FileInfoSection/FileInfoSection';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('#features/csv-import/ui/FileInfoSection/useFileInfoSection', () => ({
  useFileInfoSection: () => ({
    fileName: 'statement.csv',
    fileSize: '4 KB',
    rowCount: 12,
    encoding: 'UTF-8',
    separator: 'Comma',
    detectedBank: 'Example Bank',
    handleReset: () => undefined,
  }),
}));

describe('FileInfoSection', () => {
  it('renders the selected file details and detected bank', () => {
    render(<FileInfoSection />);

    expect(screen.getByText('statement.csv')).toBeInTheDocument();
    expect(screen.getByText('UTF-8')).toBeInTheDocument();
    expect(screen.getByText('Comma')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Example Bank');
  });
});
