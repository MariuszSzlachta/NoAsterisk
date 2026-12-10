import { describe, expect, it } from 'vitest';

import { composeRecordAad } from '#shared/adapters/persistence/crypto/compose-record-aad';

describe('composeRecordAad', () => {
  it('encodes the record identity and crypto version as authenticated data', () => {
    const encoded = composeRecordAad('transactions', 'transaction-1');

    expect(new TextDecoder().decode(encoded)).toBe(
      'budgetflow|1|transactions|transaction-1',
    );
  });

  it('uses the supplied crypto version', () => {
    const encoded = composeRecordAad('categories', 'category-1', 3);

    expect(new TextDecoder().decode(encoded)).toBe(
      'budgetflow|3|categories|category-1',
    );
  });
});
