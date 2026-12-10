import { afterEach, describe, expect, it, vi } from 'vitest';

import { createDatabaseLock } from '#shared/adapters/persistence/session/database-lock';

describe('createDatabaseLock', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('runs fallback tasks in order and continues after the first task settles', async () => {
    vi.stubGlobal('navigator', {});
    const runExclusive = createDatabaseLock();
    const events = vi.fn<(event: string) => void>();
    const first = runExclusive(async () => {
      events('first-start');
      await Promise.resolve();
      events('first-end');
    });
    const second = runExclusive(() => {
      events('second');
      return Promise.resolve();
    });

    await Promise.all([first, second]);

    expect(events.mock.calls).toEqual([
      ['first-start'],
      ['first-end'],
      ['second'],
    ]);
  });
});
