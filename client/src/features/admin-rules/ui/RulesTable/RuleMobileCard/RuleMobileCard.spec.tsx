import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { RuleViewModel } from '#features/admin-rules/model/types';
import { RuleMobileCard } from '#features/admin-rules/ui/RulesTable/RuleMobileCard';

const RULE: RuleViewModel = {
  id: 'rule-1',
  keyword: 'GROCERY SHOP',
  matcherType: 'Contains',
  matcherLabel: 'Contains',
  categoryId: 'category-1',
  categoryLabel: 'Groceries',
  categoryColor: 'var(--color-food)',
  priority: 3,
  createdAt: '2026-12-10',
};

describe('RuleMobileCard', () => {
  it('renders rule details and its category color', () => {
    const { container } = render(
      <RuleMobileCard
        rule={RULE}
        onEdit={vi.fn<(ruleId: string) => void>()}
        onDelete={vi.fn<(ruleId: string) => void>()}
        categoryLabel="Category"
        priorityLabel="Priority"
        editLabel="Edit"
        deleteLabel="Delete"
      />,
    );

    expect(screen.getByText('GROCERY SHOP')).toBeInTheDocument();
    expect(screen.getByText('Groceries')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(container.querySelector('[style]')).toHaveStyle({
      backgroundColor: 'var(--color-food)',
    });
  });
});
