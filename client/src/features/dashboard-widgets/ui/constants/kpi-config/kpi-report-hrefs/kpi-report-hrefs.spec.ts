import { describe, expect, it } from 'vitest';

import type { KpiId } from '#features/dashboard-widgets/model/types';
import { KPI_REPORT_HREFS } from '#features/dashboard-widgets/ui/constants/kpi-config/kpi-report-hrefs';

const reportLinks: ReadonlyArray<readonly [KpiId, string]> = [
  ['balance', '/analytics?metric=balance'],
  ['income', '/analytics?metric=income'],
  ['expenses', '/analytics?metric=expenses'],
  ['savings', '/analytics?metric=savings'],
];

describe('KPI_REPORT_HREFS', () => {
  it.each(reportLinks)(
    'links the %s KPI to its matching analysis',
    (id, href) => {
      expect(KPI_REPORT_HREFS[id]).toBe(href);
    },
  );
});
