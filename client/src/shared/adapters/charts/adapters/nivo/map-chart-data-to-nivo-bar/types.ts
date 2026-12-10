export interface NivoBarDataPoint {
  readonly [key: string]: string | number;
  readonly id: string;
  readonly label: string;
  readonly value: number;
}
