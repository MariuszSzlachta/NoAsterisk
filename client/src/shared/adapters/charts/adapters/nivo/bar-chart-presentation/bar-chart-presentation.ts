import {
  COLOR_FG,
  COLOR_FG_MUTED,
  FONT_FEATURE_SETTINGS,
  FONT_MONO,
  FONT_SANS,
  FONT_SIZE_MD,
  FONT_SIZE_SM,
  LETTER_SPACING_TIGHT,
} from '#shared/adapters/charts/adapters/nivo/nivo-defaults';

export const BAR_CHART_PRESENTATION = {
  keys: ['value'],
  labelTextColor: COLOR_FG_MUTED,
  margin: { top: 10, right: 60, bottom: 10, left: 120 },
  axisLeft: { tickPadding: 8 },
  theme: {
    axis: {
      ticks: {
        text: {
          fill: COLOR_FG_MUTED,
          fontSize: FONT_SIZE_MD,
          fontFamily: FONT_SANS,
          fontFeatureSettings: FONT_FEATURE_SETTINGS,
          letterSpacing: LETTER_SPACING_TIGHT,
        },
      },
    },
    labels: {
      text: {
        fontSize: FONT_SIZE_SM,
        fontFamily: FONT_MONO,
        fill: COLOR_FG,
        fontFeatureSettings: FONT_FEATURE_SETTINGS,
        letterSpacing: LETTER_SPACING_TIGHT,
      },
    },
  },
};
