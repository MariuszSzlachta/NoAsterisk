import { afterEach, describe, expect, it, vi } from 'vitest';

import { useToast } from '#shared/hooks/useToast/useToast';

describe('useToast', () => {
  afterEach(() => {
    vi.useRealTimers();
    useToast.setState({ toasts: [] });
  });

  it('adds a toast and removes it after the auto-dismiss interval', () => {
    vi.useFakeTimers();

    useToast.getState().addToast('Saved', 'success');

    expect(useToast.getState().toasts).toHaveLength(1);
    expect(useToast.getState().toasts[0]).toMatchObject({
      message: 'Saved',
      kind: 'success',
    });

    vi.advanceTimersByTime(4000);

    expect(useToast.getState().toasts).toEqual([]);
  });

  it('removes only the toast with the requested id', () => {
    useToast.setState({
      toasts: [
        { id: 'first', message: 'First', kind: 'info' },
        { id: 'second', message: 'Second', kind: 'error' },
      ],
    });

    useToast.getState().removeToast('first');

    expect(useToast.getState().toasts).toEqual([
      { id: 'second', message: 'Second', kind: 'error' },
    ]);
  });
});
