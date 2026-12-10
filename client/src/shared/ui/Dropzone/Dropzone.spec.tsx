import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { DROPZONE_DROP_TARGET_NAME_PATTERN } from '#shared/ui/Dropzone/drop-target-name';
import { Dropzone } from '#shared/ui/Dropzone/Dropzone';

const ignoreFileSelection = (): void => undefined;

const createFile = (name: string, sizeBytes: number): File => {
  const content = new Uint8Array(sizeBytes);
  return new File([content], name, { type: 'text/csv' });
};

describe('Dropzone', () => {
  it('renders upload instructions', () => {
    render(<Dropzone onFileSelect={ignoreFileSelection} />);

    expect(
      screen.getByText('Przeciągnij i upuść plik CSV'),
    ).toBeInTheDocument();
    expect(screen.getByText('Wybierz plik')).toBeInTheDocument();
  });

  it('calls onFileSelect when file is selected via input', async () => {
    const handleFile = vi.fn<(file: File) => void>();
    render(<Dropzone onFileSelect={handleFile} />);

    const file = createFile('data.csv', 100);
    const input = screen.getByTestId('file-input');
    await userEvent.upload(input, file);

    expect(handleFile).toHaveBeenCalledWith(file);
  });

  it('calls onFileSelect on drop', () => {
    const handleFile = vi.fn<(file: File) => void>();
    render(<Dropzone onFileSelect={handleFile} />);

    const file = createFile('bank.csv', 100);
    const dropzone = screen.getByRole('button', {
      name: DROPZONE_DROP_TARGET_NAME_PATTERN,
    });
    fireEvent.drop(dropzone, { dataTransfer: { files: [file] } });

    expect(handleFile).toHaveBeenCalledWith(file);
  });

  it('shows dragover style on drag over', () => {
    render(<Dropzone onFileSelect={ignoreFileSelection} />);

    const dropzone = screen.getByRole('button', {
      name: DROPZONE_DROP_TARGET_NAME_PATTERN,
    });
    fireEvent.dragOver(dropzone);

    expect(dropzone.className).toContain('border-primary');
  });

  it('displays error message when error prop is set', () => {
    render(
      <Dropzone onFileSelect={ignoreFileSelection} error="Plik za duży" />,
    );

    expect(screen.getByText('Plik za duży')).toBeInTheDocument();
  });

  it('rejects files exceeding maxSizeMb', async () => {
    const handleFile = vi.fn<(file: File) => void>();
    render(<Dropzone onFileSelect={handleFile} maxSizeMb={1} />);

    const file = createFile('big.csv', 2 * 1024 * 1024);
    const input = screen.getByTestId('file-input');
    await userEvent.upload(input, file);

    expect(handleFile).not.toHaveBeenCalled();
  });
});
