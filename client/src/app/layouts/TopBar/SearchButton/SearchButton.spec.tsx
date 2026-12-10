import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { SearchButton } from '#app/layouts/TopBar/SearchButton/SearchButton';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe('SearchButton', () => {
  it('labels the search control and shows its prompt', () => {
    render(<SearchButton />);

    expect(
      screen.getByRole('button', { name: 'topbar.searchLabel' }),
    ).toBeInTheDocument();
    expect(screen.getByText('topbar.search')).toBeInTheDocument();
  });
});
