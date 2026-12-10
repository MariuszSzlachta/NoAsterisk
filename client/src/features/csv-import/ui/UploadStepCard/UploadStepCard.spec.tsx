import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { UploadStepCard } from '#features/csv-import/ui/UploadStepCard/UploadStepCard';

const callbacks = vi.hoisted(() => ({
  next: vi.fn<() => void>(),
  selectFile: vi.fn<(file: File) => void>(),
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

vi.mock('#features/csv-import/ui/hooks/useImportWizard', () => ({
  useImportWizard: () => ({
    parseError: undefined,
    isFileLoaded: true,
    handleFileSelectFromDropzone: callbacks.selectFile,
    handleNextStep: callbacks.next,
  }),
}));

vi.mock('#features/csv-import/ui/FileInfoSection', () => ({
  FileInfoSection: () => <div>Selected file details</div>,
}));

describe('UploadStepCard', () => {
  it('shows selected file details and advances when continuing', () => {
    render(<UploadStepCard />);

    expect(screen.getByText('Selected file details')).toBeInTheDocument();
    const nextButton = screen.getByRole('button', {
      name: 'import.upload.next',
    });
    expect(nextButton).toBeEnabled();
    fireEvent.click(nextButton);

    expect(callbacks.next).toHaveBeenCalledOnce();
  });
});
