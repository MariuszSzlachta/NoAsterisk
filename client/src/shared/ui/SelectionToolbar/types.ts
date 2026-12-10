import type { ReactNode } from 'react';

export interface SelectionAction {
  readonly label: string;
  readonly icon?: ReactNode;
  readonly onClick: () => void;
  readonly variant?: 'default' | 'danger';
  readonly disabled?: boolean;
}

export interface SelectionToolbarProps {
  readonly count: number;
  readonly actions: readonly SelectionAction[];
  readonly onClear: () => void;
  readonly label?: string;
}
