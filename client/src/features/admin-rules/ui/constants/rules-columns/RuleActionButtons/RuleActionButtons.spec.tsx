import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { RuleViewModel } from '#features/admin-rules/model/types';
import { RuleActionButtons } from '#features/admin-rules/ui/constants/rules-columns/RuleActionButtons/RuleActionButtons';
import { i18n } from '#shared/i18n/i18n-instance';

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

const translate = i18n.getFixedT(null, 'translation');

describe('RuleActionButtons', () => {
  it('calls edit and delete handlers with the row id', () => {
    const handleEdit = vi.fn<(ruleId: string) => void>();
    const handleDelete = vi.fn<(ruleId: string) => void>();
    render(
      <RuleActionButtons
        row={rule}
        handleEdit={handleEdit}
        handleDelete={handleDelete}
        t={translate}
      />,
    );

    fireEvent.click(
      screen.getByRole('button', {
        name: 'rules.actions.edit',
      }),
    );
    fireEvent.click(
      screen.getByRole('button', {
        name: 'rules.actions.delete',
      }),
    );

    expect(handleEdit).toHaveBeenCalledWith('rule-1');
    expect(handleDelete).toHaveBeenCalledWith('rule-1');
  });
});
