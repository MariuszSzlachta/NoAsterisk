export type ProgressColor = 'primary' | 'income' | 'expense' | 'warning';

export interface ProgressProps {
  readonly value: number;
  readonly max?: number;
  readonly color?: ProgressColor;
  readonly className?: string;
}
