import type { AxisTickProps } from '@nivo/axes';

export type LastXAxisTickProps = Pick<
  AxisTickProps<string | number>,
  | 'tickIndex'
  | 'value'
  | 'x'
  | 'y'
  | 'lineY'
  | 'textX'
  | 'textY'
  | 'textBaseline'
  | 'textAnchor'
  | 'rotate'
  | 'theme'
> & {
  readonly lastTickIndex: number;
  readonly lastTickOffset: number;
};
