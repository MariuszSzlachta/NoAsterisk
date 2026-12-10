import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { RuleViewModel } from '#features/admin-rules/model/types';
import { RuleActions } from '#features/admin-rules/ui/RulesTable/RuleActions/RuleActions';

const rule: RuleViewModel = {
  id: 'rule-1',
  keyword: 'market',
  matcherType: 'Contains',
  matcherLabel: 'Contains',
  categoryId: 'category-1',
  categoryLabel: 'Food',
  categoryColor: 'green',
  priority: 1,
  createdAt: '2026-01-01T00:00:00.000Z',
};

describe('RuleActions', () => {
  it('calls edit and delete handlers with the rule id', () => {
    const onEdit = vi.fn<(ruleId: string) => void>();
    const onDelete = vi.fn<(ruleId: string) => void>();

    render(
      <RuleActions
        rule={rule}
        onEdit={onEdit}
        onDelete={onDelete}
        editLabel="Edit rule"
        deleteLabel="Delete rule"
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Edit rule' }));
    fireEvent.click(screen.getByRole('button', { name: 'Delete rule' }));

    expect(onEdit).toHaveBeenCalledWith('rule-1');
    expect(onDelete).toHaveBeenCalledWith('rule-1');
  });
});
