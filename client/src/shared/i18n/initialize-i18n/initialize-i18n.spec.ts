import { describe, expect, it } from 'vitest';

import { i18n } from '#shared/i18n/i18n-instance';
import { i18nReady } from '#shared/i18n/initialize-i18n';

describe('i18n initialization', () => {
  it('resolves after the translation resources are initialized', async () => {
    await expect(i18nReady).resolves.toBeDefined();
    expect(i18n.isInitialized).toBe(true);
  });
});
