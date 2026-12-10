import { render } from '@testing-library/react';
import { createInstance } from 'i18next';
import { describe, expect, it } from 'vitest';

import type { TransactionRow } from '#features/csv-import/model/types';
import { createImportGridColumns } from '#features/csv-import/ui/constants/create-import-grid-columns/create-import-grid-columns';

const i18n = createInstance();
await i18n.init({
  lng: 'en',
  resources: { en: { translation: {} } },
});

describe('createImportGridColumns', () => {
  const columns = createImportGridColumns(i18n.getFixedT('en'));
  const amountCol = columns.find((c) => c.field === 'amount');

  if (amountCol === undefined) {
    throw new Error('amount column was not created');
  }

  const comparator = amountCol.comparator;
  if (comparator === undefined) {
    throw new Error('amount column has no comparator');
  }

  const row: TransactionRow = {
    id: 'transaction-1',
    date: '2026-01-01',
    title: 'Test transaction',
    amount: 0,
    currency: 'PLN',
    status: 'ok',
  };

  describe('amount cellRenderer', () => {
    const renderAmount = (value: string | number | undefined): string => {
      const renderer = amountCol.cellRenderer;
      if (!renderer) {
        throw new Error('amount column has no cellRenderer');
      }

      const { container } = render(
        <>{renderer({ value, data: row, rowIndex: 0 })}</>,
      );
      return container.textContent;
    };

    it('renders dash for NaN', () => {
      expect(renderAmount(NaN)).toBe('—');
    });

    it('renders dash for Infinity', () => {
      expect(renderAmount(Infinity)).toBe('—');
    });

    it('renders dash for undefined', () => {
      expect(renderAmount(undefined)).toBe('—');
    });

    it('renders dash for non-number string', () => {
      expect(renderAmount('abc')).toBe('—');
    });

    it('renders positive amount with + prefix', () => {
      const text = renderAmount(1234.56);
      expect(text).toContain('+');
      expect(text).toContain('1');
      expect(text).toContain('234');
    });

    it('renders negative amount with − prefix', () => {
      const text = renderAmount(-87.43);
      expect(text).toContain('−');
      expect(text).toContain('87');
    });
  });

  describe('amount comparator', () => {
    it('exists on amount column', () => {
      expect(comparator).toBeDefined();
    });

    it('sorts numbers correctly', () => {
      expect(comparator(100, 50, row, row)).toBeGreaterThan(0);
      expect(comparator(-100, 50, row, row)).toBeLessThan(0);
      expect(comparator(50, 50, row, row)).toBe(0);
    });

    it('sorts NaN values to the end (before any real number)', () => {
      // NaN is "less than" any real number → sorts last in descending
      expect(comparator(NaN, 100, row, row)).toBeLessThan(0);
      expect(comparator(100, NaN, row, row)).toBeGreaterThan(0);
      // Two NaN are equal
      expect(comparator(NaN, NaN, row, row)).toBe(0);
    });
  });
});
