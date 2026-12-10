import { DataAccessInvariant } from '@privacy/domain/errors/data-access-invariant';

describe('DataAccessInvariant', () => {
  it('exposes a stable domain error name and message', () => {
    const error = new DataAccessInvariant();

    expect(error.name).toBe('DomainError');
    expect(error.message).toBe('Data access request invariant violated.');
  });
});
