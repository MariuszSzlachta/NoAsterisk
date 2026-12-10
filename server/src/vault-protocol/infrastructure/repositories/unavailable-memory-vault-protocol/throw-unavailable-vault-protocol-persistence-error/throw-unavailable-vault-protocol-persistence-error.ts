import { DomainError } from '@budget/domain';

export const throwUnavailableVaultProtocolPersistenceError = (): never => {
  throw new DomainError('Vault protocol persistence is unavailable');
};
