import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { LegalDocumentPage } from '#pages/LegalDocumentPage';
import { LEGAL_SECTION_COUNT } from '#pages/LegalDocumentPage/legal-section-count';

interface LegalDocumentCase {
  readonly document: 'privacy' | 'terms';
  readonly expectedTitle: string;
}

const LEGAL_DOCUMENT_CASES: ReadonlyArray<LegalDocumentCase> = [
  { document: 'privacy', expectedTitle: 'legal.privacy.title' },
  { document: 'terms', expectedTitle: 'legal.terms.title' },
];

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe('LegalDocumentPage', () => {
  it.each(LEGAL_DOCUMENT_CASES)(
    'renders the $document document with its sections',
    ({ document, expectedTitle }) => {
      render(<LegalDocumentPage document={document} />);

      expect(
        screen.getByRole('heading', { level: 1, name: expectedTitle }),
      ).toBeInTheDocument();
      expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(
        LEGAL_SECTION_COUNT,
      );
    },
  );
});
