import { describe, it, expect } from 'vitest';
import { DomainError } from '#domain/shared/domain-error';
describe('DomainError', () => {
  it('retains the domain failure name, message and Error behavior', () => {
    const error = new DomainError('The account is outside the workspace');
    expect(error.name).toBe('DomainError');
    expect(error.message).toBe('The account is outside the workspace');
    expect(error).toBeInstanceOf(Error);
  });
});
