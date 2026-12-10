import { MemoryRouter } from 'react-router-dom';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { TopBarBreadcrumb } from '#app/layouts/TopBar/TopBarBreadcrumb/TopBarBreadcrumb';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe('TopBarBreadcrumb', () => {
  it('links to its parent route and displays the current title', () => {
    render(
      <MemoryRouter>
        <TopBarBreadcrumb
          breadcrumb="breadcrumb.importHistory"
          title="titles.importHistory"
          parentPath="/import"
        />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('navigation', { name: 'Breadcrumb' }),
    ).toHaveTextContent('breadcrumb.import');
    expect(
      screen.getByRole('link', { name: 'breadcrumb.import' }),
    ).toHaveAttribute('href', '/import');
    expect(
      screen.getByRole('heading', { name: 'titles.importHistory' }),
    ).toBeInTheDocument();
  });
});
