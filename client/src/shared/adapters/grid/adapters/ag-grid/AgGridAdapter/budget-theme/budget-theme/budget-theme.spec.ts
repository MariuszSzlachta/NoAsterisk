import { describe, expect, it } from 'vitest';

import { budgetTheme } from '#shared/adapters/grid/adapters/ag-grid/AgGridAdapter/budget-theme';

describe('budgetTheme', () => {
  it('uses the AG Grid theming API object instead of legacy CSS themes', () => {
    expect(budgetTheme).not.toBe('legacy');
  });
});
