import { DomainError } from '@budget/domain';
import { ParserConfig } from '@import-profiles/domain/value-objects/parser-config';

describe('ParserConfig', () => {
  it('throws when delimiter is empty', () => {
    expect(() => new ParserConfig('', true, 'YYYY-MM-DD', 'utf-8')).toThrow(
      DomainError,
    );
  });

  it('throws when dateFormat is empty', () => {
    expect(() => new ParserConfig(',', true, '  ', 'utf-8')).toThrow(
      DomainError,
    );
  });

  it('throws when encoding is empty', () => {
    expect(() => new ParserConfig(',', true, 'YYYY-MM-DD', '  ')).toThrow(
      DomainError,
    );
  });

  describe('equals', () => {
    it('returns true when all values are the same', () => {
      const a = new ParserConfig(',', true, 'YYYY-MM-DD', 'utf-8');
      const b = new ParserConfig(',', true, 'YYYY-MM-DD', 'utf-8');
      expect(a.equals(b)).toBe(true);
    });

    it('returns false when a value differs', () => {
      const a = new ParserConfig(',', true, 'YYYY-MM-DD', 'utf-8');
      const b = new ParserConfig(';', true, 'YYYY-MM-DD', 'utf-8');
      expect(a.equals(b)).toBe(false);
    });
  });
});
