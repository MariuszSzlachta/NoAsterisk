export interface PieTooltipDatum {
  readonly label: string | number;
  readonly value: number;
  readonly color: string;
}

export interface PieTooltipProps {
  readonly datum: PieTooltipDatum;
}
