import { MemoryRouter } from 'react-router-dom';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { ImportCsvLink } from '#app/layouts/TopBar/ImportCsvLink/ImportCsvLink';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe('ImportCsvLink', () => {
  it('links to CSV import with an accessible label', () => {
    render(
      <MemoryRouter>
        <ImportCsvLink />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('link', { name: 'topbar.importCsv' }),
    ).toHaveAttribute('href', '/import');
  });
});
