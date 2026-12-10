import type { PieCustomLayerProps } from '@nivo/pie';

import type { NivoPieDataPoint } from '#shared/adapters/charts/adapters/nivo/map-chart-data-to-nivo-pie/types';

export type PieCenterLayerProps = Pick<
  PieCustomLayerProps<NivoPieDataPoint>,
  'centerX' | 'centerY'
>;
