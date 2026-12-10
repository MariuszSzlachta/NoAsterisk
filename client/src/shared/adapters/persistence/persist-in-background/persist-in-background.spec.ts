import { afterEach, describe, expect, it, vi } from 'vitest';

import { persistInBackground } from '#shared/adapters/persistence/persist-in-background';
import { encryptedPersistence } from '#shared/adapters/persistence/session';

describe('persistInBackground', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('passes the original failure to fail-closed handling while the session stays unlocked', async () => {
    const error = new Error('background write failed');
    vi.spyOn(encryptedPersistence, 'isUnlocked').mockReturnValue(true);
    const failClosed = vi
      .spyOn(encryptedPersistence, 'failClosed')
      .mockImplementation(() => undefined);

    persistInBackground(Promise.reject(error));
    await Promise.resolve();

    expect(failClosed).toHaveBeenCalledOnce();
    expect(failClosed).toHaveBeenCalledWith(error);
    expect(error.message).toBe('background write failed');
  });
});
