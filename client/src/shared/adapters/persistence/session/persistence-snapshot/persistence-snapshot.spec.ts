import { describe, expect, it, vi } from 'vitest';

import { createPersistenceSnapshot } from '#shared/adapters/persistence/session/persistence-snapshot';

describe('createPersistenceSnapshot', () => {
  it('merges updates and notifies subscribers once in subscription order', () => {
    const store = createPersistenceSnapshot();
    const firstListener = vi.fn<() => void>();
    const secondListener = vi.fn<() => void>();
    const initialSnapshot = store.getSnapshot();
    const unsubscribeFirst = store.subscribe(firstListener);
    store.subscribe(secondListener);

    store.setSnapshot({ status: 'unlocked', storage: 'granted' });

    expect(store.getSnapshot()).not.toBe(initialSnapshot);
    expect(store.getSnapshot()).toMatchObject({
      status: 'unlocked',
      storage: 'granted',
    });
    expect(firstListener).toHaveBeenCalledOnce();
    expect(secondListener).toHaveBeenCalledOnce();
    expect(firstListener.mock.invocationCallOrder[0]).toBeLessThan(
      secondListener.mock.invocationCallOrder[0] ?? Number.POSITIVE_INFINITY,
    );

    store.setSnapshot({ error: 'Access denied' });
    expect(store.getSnapshot()).toMatchObject({
      status: 'unlocked',
      storage: 'granted',
      error: 'Access denied',
    });
    expect(firstListener).toHaveBeenCalledTimes(2);
    expect(secondListener).toHaveBeenCalledTimes(2);

    unsubscribeFirst();
    store.setSnapshot({ status: 'locked' });

    expect(firstListener).toHaveBeenCalledTimes(2);
    expect(secondListener).toHaveBeenCalledTimes(3);
  });
});
