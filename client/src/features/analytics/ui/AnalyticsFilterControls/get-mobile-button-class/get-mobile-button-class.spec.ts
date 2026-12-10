import { describe, expect, it } from 'vitest';

import { getMobileButtonClass } from '#features/analytics/ui/AnalyticsFilterControls/get-mobile-button-class';

describe('getMobileButtonClass', () => {
  it('keeps a touch-sized active control with accessible contrast', () => {
    expect(getMobileButtonClass(true)).toContain(
      'min-h-12 rounded-md px-3 py-3 text-sm font-medium transition-colors bg-primary text-primary-foreground',
    );
  });

  it('uses the muted palette when not selected', () => {
    expect(getMobileButtonClass(false)).toContain(
      'bg-surface-2 text-muted-foreground hover:text-foreground',
    );
  });
});
