import { describe, expect, it } from 'vitest';

import { getDesktopButtonClass } from '#features/analytics/ui/AnalyticsFilterControls/get-desktop-button-class';

describe('getDesktopButtonClass', () => {
  it('uses the active palette when selected', () => {
    expect(getDesktopButtonClass(true)).toContain('bg-primary text-white');
  });

  it('uses the muted palette when not selected', () => {
    expect(getDesktopButtonClass(false)).toContain(
      'bg-surface-2 text-muted-foreground hover:text-foreground',
    );
  });
});
