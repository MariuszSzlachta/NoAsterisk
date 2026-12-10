import type { LegendProps } from '@nivo/legends';

import {
  COLOR_FG_MUTED,
  FONT_SANS,
  FONT_SIZE_MD,
} from '#shared/adapters/charts/adapters/nivo/nivo-defaults';

export const PIE_CHART_PRESENTATION = {
  innerRadius: 0.65,
  marginWithLegend: { top: 10, right: 160, bottom: 10, left: 10 },
  marginWithoutLegend: { top: 10, right: 10, bottom: 10, left: 10 },
  legendRight: {
    anchor: 'right',
    direction: 'column',
    translateX: 150,
    itemWidth: 140,
    itemHeight: 26,
    symbolSize: 10,
    symbolShape: 'square',
  } satisfies LegendProps,
  theme: {
    legends: {
      text: {
        fill: COLOR_FG_MUTED,
        fontSize: FONT_SIZE_MD,
        fontFamily: FONT_SANS,
      },
    },
  },
};
