import { MemoryRouter } from 'react-router-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { Home } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';

import { SidebarNavLink } from '#app/layouts/Sidebar/SidebarNavLink/SidebarNavLink';

const OVERVIEW_ENTRY = ['/overview'];

describe('SidebarNavLink', () => {
  it('marks a link active when its route matches the current path', () => {
    render(
      <MemoryRouter initialEntries={OVERVIEW_ENTRY}>
        <SidebarNavLink icon={Home} to="/overview">
          Overview
        </SidebarNavLink>
      </MemoryRouter>,
    );

    const link = screen.getByRole('link', { name: 'Overview' });

    expect(link).toHaveAttribute('aria-current', 'page');
    expect(link).toHaveClass('bg-primary-soft', 'text-primary');
    expect(link).toHaveClass('gap-[11px]', 'px-2.5');
  });

  it('renders inactive mobile styling, trailing content, and click behavior', () => {
    const onClick = vi.fn<() => void>();

    render(
      <MemoryRouter initialEntries={OVERVIEW_ENTRY}>
        <SidebarNavLink
          icon={Home}
          to="/settings"
          mobile
          onClick={onClick}
          trailing={<span>New</span>}
        >
          Settings
        </SidebarNavLink>
      </MemoryRouter>,
    );

    const link = screen.getByRole('link', { name: 'Settings New' });

    expect(link).not.toHaveAttribute('aria-current');
    expect(link).toHaveClass('text-muted-foreground', 'hover:bg-surface-2');
    expect(link).toHaveClass('min-h-12', 'gap-3', 'px-3', 'py-3', 'text-sm');
    fireEvent.click(link);
    expect(onClick).toHaveBeenCalledOnce();
  });
});
