import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { AnonymizationEntry } from '#features/csv-import/model/types';
import { AnonymizationPopover } from '#features/csv-import/ui/AnonymizationPopover/AnonymizationPopover';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const REVIEW_ENTRY: AnonymizationEntry = {
  rowIndex: 0,
  originalTitle: 'Synthetic account contact demo-001',
  anonymizedTitle: 'Synthetic account contact PERSON_1',
  spans: [],
  status: 'needs_review',
  accepted: false,
};
const SAFE_ENTRY: AnonymizationEntry = {
  ...REVIEW_ENTRY,
  status: 'safe',
  accepted: true,
};

describe('AnonymizationPopover', () => {
  it('shows original and anonymized synthetic titles and closes on Escape', () => {
    const onClose = vi.fn<() => void>();

    render(
      <AnonymizationPopover
        entry={REVIEW_ENTRY}
        isEditing={false}
        editValue={REVIEW_ENTRY.anonymizedTitle}
        onClose={onClose}
        onRestore={vi.fn<() => void>()}
        onStartEdit={vi.fn<() => void>()}
        onEditValueChange={vi.fn<
          (event: React.ChangeEvent<HTMLInputElement>) => void
        >()}
        onEditSave={vi.fn<() => void>()}
      />,
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(
      screen.getByText('Synthetic account contact demo-001'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Synthetic account contact PERSON_1'),
    ).toBeInTheDocument();

    fireEvent.keyDown(document, { key: 'Escape' });

    expect(onClose).toHaveBeenCalledOnce();
  });

  it('allows editing a safe entry without offering restore', () => {
    const onEditSave = vi.fn<() => void>();

    render(
      <AnonymizationPopover
        entry={SAFE_ENTRY}
        isEditing
        editValue="Synthetic account contact PERSON_1"
        onClose={vi.fn<() => void>()}
        onRestore={vi.fn<() => void>()}
        onStartEdit={vi.fn<() => void>()}
        onEditValueChange={vi.fn<
          (event: React.ChangeEvent<HTMLInputElement>) => void
        >()}
        onEditSave={onEditSave}
      />,
    );

    expect(
      screen.getByRole('textbox', {
        name: 'import.anonymization.popover.anonymized',
      }),
    ).toHaveValue('Synthetic account contact PERSON_1');
    expect(
      screen.queryByRole('button', {
        name: 'import.anonymization.popover.restore',
      }),
    ).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', {
        name: 'import.anonymization.popover.save',
      }),
    );

    expect(onEditSave).toHaveBeenCalledOnce();
  });
});
