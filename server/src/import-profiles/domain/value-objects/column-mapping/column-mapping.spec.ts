import { DomainError } from '@budget/domain';
import { ColumnMapping } from '@import-profiles/domain/value-objects/column-mapping';

describe('ColumnMapping', () => {
  it('throws when sourceColumn is empty', () => {
    expect(() => new ColumnMapping('', 'date', true)).toThrow(DomainError);
  });

  it('throws when targetField is empty', () => {
    expect(() => new ColumnMapping('Date', '  ', true)).toThrow(DomainError);
  });

  describe('equals', () => {
    it('returns true when all values are the same', () => {
      const a = new ColumnMapping('Date', 'date', true);
      const b = new ColumnMapping('Date', 'date', true);
      expect(a.equals(b)).toBe(true);
    });

    it('returns false when a value differs', () => {
      const a = new ColumnMapping('Date', 'date', true);
      const b = new ColumnMapping('Date', 'date', false);
      expect(a.equals(b)).toBe(false);
    });
  });
});
