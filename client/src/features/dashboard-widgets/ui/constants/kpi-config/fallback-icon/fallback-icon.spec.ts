import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { FALLBACK_ICON } from '#features/dashboard-widgets/ui/constants/kpi-config/fallback-icon';

describe('FALLBACK_ICON', () => {
  it('renders the fallback icon at the same compact size as the KPI icons', () => {
    const markup = renderToStaticMarkup(FALLBACK_ICON);

    expect(markup).toContain('width="16"');
    expect(markup).toContain('height="16"');
  });
});
