import { describe, expect, it } from 'vitest';

import { mapKpiDtoToVm } from '#features/dashboard-widgets/model/transformers/map-kpi-dto-to-vm';
import type { KpiDto } from '#features/dashboard-widgets/model/types';

describe('mapKpiDtoToVm', () => {
  it('maps DTO values and presentation config to a view model', () => {
    const dto: KpiDto = {
      id: 'balance',
      label: 'Balance',
      value: '12 450,00 zł',
      deltaPercent: '+2,4%',
      trend: 'up',
    };

    expect(
      mapKpiDtoToVm(dto, { icon: null, iconHref: '/analytics' }),
    ).toMatchObject({
      label: 'Balance',
      value: '12 450,00 zł',
      delta: '+2,4%',
      trend: 'up',
      iconHref: '/analytics',
    });
  });
});
