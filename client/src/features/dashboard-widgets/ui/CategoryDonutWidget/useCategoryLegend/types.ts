export interface LegendItem {
  readonly label: string;
  readonly percent: number;
  readonly color: string;
  readonly isGrouped: boolean;
  readonly groupedCount?: number;
}
