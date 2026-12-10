import type { LegendProps } from '@nivo/legends';
import type { LineSeries, LineSvgLayer } from '@nivo/line';

import { GradientAreaLayer } from '#shared/adapters/charts/adapters/nivo/gradient-area-layer';
import { LastPointLayer } from '#shared/adapters/charts/adapters/nivo/last-point-layer';
import {
  COLOR_BORDER,
  COLOR_FG_MUTED,
  COLOR_FG_SUBTLE,
  FONT_FEATURE_SETTINGS,
  FONT_SANS,
  FONT_SIZE_MD,
  FONT_SIZE_XS,
  LETTER_SPACING_TIGHT,
} from '#shared/adapters/charts/adapters/nivo/nivo-defaults';

export const LINE_CHART_PRESENTATION = {
  margins: {
    regular: { top: 12, right: 20, bottom: 44, left: 48 },
    withLegend: { top: 30, right: 20, bottom: 44, left: 48 },
    compactWithLegend: { top: 30, right: 8, bottom: 40, left: 28 },
    compactWithoutLegend: { top: 12, right: 20, bottom: 40, left: 48 },
  },
  legends: {
    empty: [],
    desktop: [
      {
        anchor: 'top-right',
        direction: 'row',
        translateY: -12,
        itemWidth: 80,
        itemHeight: 20,
        symbolSize: 8,
        symbolShape: 'square',
      } satisfies LegendProps,
    ],
    compactMobile: [
      {
        anchor: 'top-right',
        direction: 'row',
        translateY: -12,
        itemWidth: 96,
        itemHeight: 20,
        symbolSize: 8,
        symbolShape: 'square',
      } satisfies LegendProps,
    ],
  },
  xScale: { type: 'point' } satisfies { readonly type: 'point' },
  yScale: { type: 'linear', min: 'auto', max: 'auto' } satisfies {
    readonly type: 'linear';
    readonly min: 'auto';
    readonly max: 'auto';
  },
  layers: [
    'grid',
    'axes',
    GradientAreaLayer,
    'lines',
    LastPointLayer,
    'crosshair',
    'slices',
    'legends',
  ] satisfies readonly LineSvgLayer<LineSeries>[],
  theme: {
    grid: { line: { stroke: COLOR_BORDER, strokeWidth: 1 } },
    axis: {
      ticks: {
        text: {
          fill: COLOR_FG_SUBTLE,
          fontSize: FONT_SIZE_XS,
          fontFamily: FONT_SANS,
          fontFeatureSettings: FONT_FEATURE_SETTINGS,
          letterSpacing: LETTER_SPACING_TIGHT,
        },
      },
    },
    crosshair: { line: { stroke: COLOR_FG_SUBTLE, strokeWidth: 1 } },
    legends: {
      text: {
        fill: COLOR_FG_MUTED,
        fontSize: FONT_SIZE_MD,
        fontFamily: FONT_SANS,
      },
    },
  },
};
