import type { ReactNode } from 'react';

export type BadgeVariant = 'soft' | 'solid' | 'outline';
export type BadgeColor =
  | 'primary'
  | 'income'
  | 'expense'
  | 'warning'
  | 'neutral'
  | 'purple'
  | 'blue'
  | 'amber';

export interface BadgeProps {
  readonly variant?: BadgeVariant;
  readonly color?: BadgeColor;
  readonly dot?: boolean;
  readonly children: ReactNode;
  readonly className?: string;
}
