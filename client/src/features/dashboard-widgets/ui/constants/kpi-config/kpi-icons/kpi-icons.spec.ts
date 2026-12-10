import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { KPI_ICONS } from '#features/dashboard-widgets/ui/constants/kpi-config/kpi-icons';

describe('KPI_ICONS', () => {
  it('provides a distinct 16-pixel icon for each KPI', () => {
    const iconMarkup = Object.values(KPI_ICONS).map((icon) =>
      renderToStaticMarkup(icon),
    );

    expect(new Set(iconMarkup).size).toBe(4);
    iconMarkup.forEach((markup) => {
      expect(markup).toContain('width="16"');
      expect(markup).toContain('height="16"');
    });
  });
});
