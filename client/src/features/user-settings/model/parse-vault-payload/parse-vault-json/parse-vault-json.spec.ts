import { describe, expect, it } from 'vitest';

import { parseVaultJson } from '#features/user-settings/model/parse-vault-payload/parse-vault-json';

describe('parseVaultJson', () => {
  it('parses JSON into a typed data value', () => {
    expect(parseVaultJson('{"schemaVersion":1}')).toEqual({ schemaVersion: 1 });
  });
});
