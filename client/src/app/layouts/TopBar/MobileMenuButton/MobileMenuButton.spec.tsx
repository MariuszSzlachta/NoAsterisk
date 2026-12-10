import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { MobileMenuButton } from '#app/layouts/TopBar/MobileMenuButton/MobileMenuButton';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe('MobileMenuButton', () => {
  it('announces the menu action and calls its handler', () => {
    const onClick = vi.fn<() => void>();

    render(<MobileMenuButton onClick={onClick} />);

    fireEvent.click(screen.getByRole('button', { name: 'nav.openMenu' }));

    expect(onClick).toHaveBeenCalledOnce();
  });
});
