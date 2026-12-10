import { describe, expect, it } from 'vitest';

import { createAutoLockConfig } from '#app/providers/PersistenceProvider/usePersistenceLifecycle/auto-lock-config';

describe('createAutoLockConfig', () => {
  it('always disables automatic locking in development', () => {
    expect(createAutoLockConfig(true, 'true').enabled).toBe(false);
  });

  it('requires an explicit production opt-in', () => {
    expect(createAutoLockConfig(false, undefined).enabled).toBe(false);
    expect(createAutoLockConfig(false, 'false').enabled).toBe(false);
    expect(createAutoLockConfig(false, 'true').enabled).toBe(true);
  });

  it('sets the idle timeout and activity events', () => {
    expect(createAutoLockConfig(false, 'true')).toMatchObject({
      afterMs: 15 * 60 * 1000,
      activityEvents: ['pointerdown', 'keydown', 'touchstart'],
    });
  });
});
