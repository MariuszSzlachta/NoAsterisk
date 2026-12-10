import { DataAccessInvariant } from '@privacy/domain/errors/data-access-invariant';
import { requireDataAccessInvariant } from '@privacy/domain/guards/require-data-access-invariant';

describe('requireDataAccessInvariant', () => {
  it('returns normally when the invariant holds', () => {
    expect(() => {
      requireDataAccessInvariant(true);
    }).not.toThrow('Data access request invariant violated.');
  });

  it('throws the domain invariant error when the condition fails', () => {
    expect(() => {
      requireDataAccessInvariant(false);
    }).toThrow('Data access request invariant violated.');
    expect(() => {
      requireDataAccessInvariant(false);
    }).toThrow(DataAccessInvariant);
  });
});
