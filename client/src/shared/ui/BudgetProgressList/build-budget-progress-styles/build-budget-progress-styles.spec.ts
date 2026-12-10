import { describe, expect, it } from 'vitest';

import { buildBudgetProgressStyles } from '#shared/ui/BudgetProgressList/build-budget-progress-styles';

describe('buildBudgetProgressStyles', () => {
  it('uses the budget color for the marker and bar width for progress', () => {
    expect(buildBudgetProgressStyles('var(--cat-groceries)', 80)).toEqual({
      colorMarker: { backgroundColor: 'var(--cat-groceries)' },
      progressBar: {
        width: '80%',
        backgroundColor: 'var(--cat-groceries)',
      },
    });
  });
});
