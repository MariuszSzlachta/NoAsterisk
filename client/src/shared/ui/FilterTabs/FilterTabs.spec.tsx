import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { FilterTabs, type FilterTab } from '#shared/ui/FilterTabs';

const TABS: readonly FilterTab[] = [
  { id: 'all', label: 'Wszystkie', count: 245 },
  { id: 'errors', label: 'Błędy', count: 3 },
  { id: 'duplicates', label: 'Duplikaty', count: 7 },
  { id: 'uncategorized', label: 'Do kategoryzacji', count: 12 },
];

describe('FilterTabs', () => {
  it('renders all tabs', () => {
    const handleChange = vi.fn<(id: string) => void>();
    render(
      <FilterTabs tabs={TABS} activeTab="all" onTabChange={handleChange} />,
    );

    expect(screen.getAllByRole('tab')).toHaveLength(4);
  });

  it('shows labels and counts', () => {
    const handleChange = vi.fn<(id: string) => void>();
    render(
      <FilterTabs tabs={TABS} activeTab="all" onTabChange={handleChange} />,
    );

    expect(screen.getByText('Wszystkie')).toBeInTheDocument();
    expect(screen.getByText('245')).toBeInTheDocument();
    expect(screen.getByText('Błędy')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('marks active tab with aria-selected', () => {
    const handleChange = vi.fn<(id: string) => void>();
    render(
      <FilterTabs tabs={TABS} activeTab="errors" onTabChange={handleChange} />,
    );

    const activeTab = screen.getByRole('tab', { name: 'Błędy' });
    expect(activeTab).toHaveAttribute('aria-selected', 'true');
  });

  it('calls onTabChange when tab clicked', async () => {
    const handleChange = vi.fn<() => void>();
    render(
      <FilterTabs tabs={TABS} activeTab="all" onTabChange={handleChange} />,
    );

    await userEvent.click(screen.getByRole('tab', { name: 'Duplikaty' }));

    expect(handleChange).toHaveBeenCalledWith('duplicates');
  });

  it('renders tablist role', () => {
    const handleChange = vi.fn<(id: string) => void>();
    render(
      <FilterTabs tabs={TABS} activeTab="all" onTabChange={handleChange} />,
    );

    expect(screen.getByRole('tablist')).toBeInTheDocument();
  });
});
