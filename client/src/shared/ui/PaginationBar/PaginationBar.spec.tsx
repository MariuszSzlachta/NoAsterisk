import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { i18n, i18nReady } from '#shared/i18n';
import { PaginationBar } from '#shared/ui/PaginationBar';

describe('PaginationBar', () => {
  it('shows the row range and advances to the next page', async () => {
    await i18nReady;
    const onPageChange = vi.fn<(page: number) => void>();
    const onPageSizeChange = vi.fn<(size: number) => void>();

    render(
      <PaginationBar
        currentPage={2}
        totalPages={3}
        totalRows={46}
        pageSize={10}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />,
    );

    expect(
      screen.getByText(
        i18n.t('pagination.range', { start: 11, end: 20, total: 46 }),
      ),
    ).toBeInTheDocument();
    await userEvent.click(
      screen.getByRole('button', { name: i18n.t('pagination.nextPage') }),
    );

    expect(onPageChange).toHaveBeenCalledWith(3);
  });
});
