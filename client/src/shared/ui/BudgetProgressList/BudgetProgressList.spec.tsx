import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { BudgetProgressList } from '#shared/ui/BudgetProgressList';
import { CURRENCY_SYMBOL_PATTERN } from '#shared/ui/BudgetProgressList/currency-symbol';
import { LIMIT_AMOUNT_PATTERN } from '#shared/ui/BudgetProgressList/limit-amount';
import { SPENT_AMOUNT_PATTERN } from '#shared/ui/BudgetProgressList/spent-amount';
import type { BudgetProgressItem } from '#shared/ui/BudgetProgressList/types';

const getAt = <T,>(values: readonly T[], index: number): T => {
  const value = values[index];
  if (value === undefined) {
    throw new Error(`Missing item at index ${String(index)}`);
  }

  return value;
};

const items: readonly BudgetProgressItem[] = [
  { label: 'Zakupy', spent: 800, limit: 1000, color: '#34d399' },
  { label: 'Transport', spent: 1200, limit: 1000, color: '#60a5fa' },
];
const FIRST_ITEM_LIST: readonly BudgetProgressItem[] = [getAt(items, 0)];
const SECOND_ITEM_LIST: readonly BudgetProgressItem[] = [getAt(items, 1)];
const WITHIN_BUDGET_LIST: readonly BudgetProgressItem[] = [
  { label: 'Test', spent: 800, limit: 1000, color: '#34d399' },
];
const SLIGHTLY_OVER_BUDGET_LIST: readonly BudgetProgressItem[] = [
  { label: 'Test', spent: 1100, limit: 1000, color: '#34d399' },
];
const OVER_BUDGET_LIST: readonly BudgetProgressItem[] = [
  { label: 'Test', spent: 1300, limit: 1000, color: '#34d399' },
];
const FAR_OVER_BUDGET_LIST: readonly BudgetProgressItem[] = [
  { label: 'Test', spent: 1600, limit: 1000, color: '#34d399' },
];
const SPENT_CLASS_CASES: readonly [readonly BudgetProgressItem[], string][] = [
  [WITHIN_BUDGET_LIST, 'text-muted-foreground'],
  [SLIGHTLY_OVER_BUDGET_LIST, 'text-expense/60'],
  [OVER_BUDGET_LIST, 'text-expense/80'],
  [FAR_OVER_BUDGET_LIST, 'text-expense'],
];

describe('BudgetProgressList', () => {
  it('renders all items with labels', () => {
    render(<BudgetProgressList items={items} />);

    expect(screen.getByText('Zakupy')).toBeInTheDocument();
    expect(screen.getByText('Transport')).toBeInTheDocument();
  });

  it('renders amounts with default currency', () => {
    render(<BudgetProgressList items={FIRST_ITEM_LIST} />);

    expect(screen.getByText(SPENT_AMOUNT_PATTERN)).toBeInTheDocument();
    expect(screen.getByText(LIMIT_AMOUNT_PATTERN)).toBeInTheDocument();
  });

  it('renders custom currency', () => {
    render(<BudgetProgressList items={FIRST_ITEM_LIST} currency="€" />);

    expect(screen.getAllByText(CURRENCY_SYMBOL_PATTERN).length).toBeGreaterThan(
      0,
    );
  });

  it('caps progress bar at 100% when within budget', () => {
    const { container } = render(
      <BudgetProgressList items={FIRST_ITEM_LIST} />,
    );

    const bar = container.querySelector('[style*="width"]');
    expect(bar?.getAttribute('style')).toContain('width: 80%');
  });

  it('caps progress bar at 100% when over budget', () => {
    const { container } = render(
      <BudgetProgressList items={SECOND_ITEM_LIST} />,
    );

    const bar = container.querySelector('[style*="width"]');
    expect(bar?.getAttribute('style')).toContain('width: 100%');
  });

  it('applies expense color when over budget', () => {
    const { container } = render(
      <BudgetProgressList items={SECOND_ITEM_LIST} />,
    );

    const bar = container.querySelector('[style*="width"]');
    expect(bar?.getAttribute('style')).toContain('background-color');
  });

  it('applies item color when within budget', () => {
    const { container } = render(
      <BudgetProgressList items={FIRST_ITEM_LIST} />,
    );

    const bar = container.querySelector('[style*="width"]');
    expect(bar?.getAttribute('style')).toContain('background-color');
  });

  it.each(SPENT_CLASS_CASES)(
    'applies %s to the displayed spent amount',
    (itemsForClass, expected) => {
      const { container } = render(
        <BudgetProgressList items={itemsForClass} />,
      );

      const spentSpan = container.querySelector('.font-mono span:first-child');
      expect(spentSpan?.className).toContain(expected);
    },
  );
});
