import { describe, expect, it } from 'vitest';

import { encodeBoundedJson } from '#shared/adapters/vault-protocol/trusted-device-enrollment/encode-bounded-json';

describe('encodeBoundedJson', () => {
  it('serializes an object when its UTF-8 representation fits the limit', () => {
    const value = { id: 'device-1' };

    expect(encodeBoundedJson(value, 64)).toBe('{"id":"device-1"}');
  });
});
