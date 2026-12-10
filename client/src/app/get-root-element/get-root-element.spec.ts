import { afterEach, describe, expect, it, vi } from 'vitest';

import { getRootElement } from '#app/get-root-element';

describe('getRootElement', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns the application root element', () => {
    const rootElement = document.createElement('div');
    vi.stubGlobal(
      'document',
      Object.freeze({ getElementById: () => rootElement }),
    );

    expect(getRootElement()).toBe(rootElement);
  });

  it('throws when the application root element is missing', () => {
    vi.stubGlobal('document', Object.freeze({ getElementById: () => null }));

    expect(() => getRootElement()).toThrow('Root element not found');
  });
});
