import { fireEvent, render, renderHook, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { DropdownMenuEntry } from '#shared/ui/DropdownMenu/types';
import { useDropdownMenu } from '#shared/ui/DropdownMenu/useDropdownMenu';

describe('useDropdownMenu', () => {
  it('preserves entry order and separator keys', () => {
    const items = [
      { label: 'Edit', onClick: vi.fn<() => void>() },
      { type: 'separator' },
      { label: 'Delete', onClick: vi.fn<() => void>(), variant: 'danger' },
    ] satisfies readonly DropdownMenuEntry[];

    const { result } = renderHook(() =>
      useDropdownMenu({ items, align: 'right' }),
    );

    expect(result.current.actions.map(({ key }) => key)).toEqual([
      'Edit',
      'sep-1',
      'Delete',
    ]);
    expect(result.current.actions.map(({ kind }) => kind)).toEqual([
      'item',
      'separator',
      'item',
    ]);
  });

  it('runs enabled actions and closes the menu', () => {
    const onClick = vi.fn<() => void>();
    const items = [
      { label: 'Edit', onClick },
    ] satisfies readonly DropdownMenuEntry[];
    const { result } = renderHook(() =>
      useDropdownMenu({ items, align: 'right' }),
    );

    const itemAction = result.current.actions[0];
    if (itemAction?.kind !== 'item') {
      throw new Error('Expected the first action to be an item');
    }

    render(
      <>
        <button onClick={result.current.handleToggle}>Open</button>
        <button onClick={itemAction.onClick}>Edit</button>
      </>,
    );
    fireEvent.click(screen.getByText('Open'));
    fireEvent.click(screen.getByText('Edit'));

    expect(onClick).toHaveBeenCalledOnce();
    expect(result.current.open).toBe(false);
  });
});
