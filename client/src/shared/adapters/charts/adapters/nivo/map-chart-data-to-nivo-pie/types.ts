export interface NivoPieDataPoint {
  readonly [key: string]: string | number;
  readonly id: string | number;
  readonly label: string | number;
  readonly value: number;
}
