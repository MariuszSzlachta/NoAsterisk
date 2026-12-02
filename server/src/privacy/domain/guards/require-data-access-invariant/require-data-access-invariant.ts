import { DataAccessInvariant } from '@privacy/domain/errors/data-access-invariant';

export const requireDataAccessInvariant = (condition: boolean): void => {
  if (!condition) {
    throw new DataAccessInvariant();
  }
};
