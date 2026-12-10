import { describe, expect, it } from 'vitest';

import { hasOnlyKeys } from '#features/user-settings/model/vault-payload/is-vault-payload/has-only-keys';

describe('hasOnlyKeys', () => {
  it('accepts an object whose keys are all allowed', () => {
    expect(
      hasOnlyKeys({ id: 'record-1', label: 'Food' }, ['id', 'label']),
    ).toBe(true);
  });

  it('rejects an object with an unrecognized key', () => {
    expect(
      hasOnlyKeys({ id: 'record-1', label: 'Food', extra: true }, [
        'id',
        'label',
      ]),
    ).toBe(false);
  });
});
