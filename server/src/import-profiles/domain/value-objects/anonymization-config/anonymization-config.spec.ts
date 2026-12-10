import { DomainError } from '@budget/domain';
import { AnonymizationConfig } from '@import-profiles/domain/value-objects/anonymization-config';
import { AnonymizationStrategy } from '@import-profiles/domain/anonymization-strategy.enum';

describe('AnonymizationConfig', () => {
  it('throws when fieldsToAnonymize is empty', () => {
    expect(
      () => new AnonymizationConfig([], AnonymizationStrategy.Hash),
    ).toThrow(DomainError);
  });

  it('throws when fieldsToAnonymize contains empty string', () => {
    expect(
      () => new AnonymizationConfig(['title', ''], AnonymizationStrategy.Mask),
    ).toThrow(DomainError);
  });

  describe('equals', () => {
    it('returns true when all values are the same', () => {
      const a = new AnonymizationConfig(['title'], AnonymizationStrategy.Hash);
      const b = new AnonymizationConfig(['title'], AnonymizationStrategy.Hash);
      expect(a.equals(b)).toBe(true);
    });

    it('returns false when a value differs', () => {
      const a = new AnonymizationConfig(['title'], AnonymizationStrategy.Hash);
      const b = new AnonymizationConfig(['title'], AnonymizationStrategy.Mask);
      expect(a.equals(b)).toBe(false);
    });
  });
});
