/**
 * Development must never lock the local vault automatically.
 * Production requires an explicit opt-in through VITE_AUTO_LOCK_ENABLED.
 */
export const createAutoLockConfig = (
  isDevelopment: boolean,
  configuredValue: string | undefined,
): {
  readonly enabled: boolean;
  readonly afterMs: number;
  readonly activityEvents: readonly string[];
} => ({
  enabled: !isDevelopment && configuredValue === 'true',
  afterMs: 15 * 60 * 1000,
  activityEvents: ['pointerdown', 'keydown', 'touchstart'],
});
