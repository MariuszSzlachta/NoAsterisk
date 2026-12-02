import { DomainError } from '#domain/shared/domain-error';

export class DataAccessInvariant extends DomainError {
  constructor() {
    super('Data access request invariant violated.');
  }
}
