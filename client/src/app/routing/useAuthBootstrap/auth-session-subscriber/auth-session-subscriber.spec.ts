import { describe, expect, it, vi } from 'vitest';

import { subscribeToAuthSession } from '#app/routing/useAuthBootstrap/auth-session-subscriber';

describe('subscribeToAuthSession', () => {
  it('notifies on auth changes and stops after unsubscribe', () => {
    const callback = vi.fn<() => void>();
    const unsubscribe = subscribeToAuthSession(callback);

    window.dispatchEvent(new Event('auth:login'));
    window.dispatchEvent(new Event('auth:session-expired'));
    expect(callback).toHaveBeenCalledTimes(2);

    unsubscribe();
    window.dispatchEvent(new Event('auth:login'));

    expect(callback).toHaveBeenCalledTimes(2);
  });
});
