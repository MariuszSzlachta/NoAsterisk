import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { PersistenceProvider } from '#app/providers/PersistenceProvider/PersistenceProvider';

const mockUsePersistenceLifecycle = vi.hoisted(() => vi.fn<() => void>());

vi.mock(
  '#app/providers/PersistenceProvider/usePersistenceLifecycle/usePersistenceLifecycle',
  () => ({
    usePersistenceLifecycle: mockUsePersistenceLifecycle,
  }),
);

describe('PersistenceProvider', () => {
  it('starts the persistence lifecycle and renders its children', () => {
    render(
      <PersistenceProvider>
        <div>application content</div>
      </PersistenceProvider>,
    );

    expect(screen.getByText('application content')).toBeInTheDocument();
    expect(mockUsePersistenceLifecycle).toHaveBeenCalledOnce();
  });
});
