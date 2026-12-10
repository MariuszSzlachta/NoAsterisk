import type { ReactNode } from 'react';

export interface DropdownMenuItem {
  readonly label: string;
  readonly icon?: ReactNode;
  readonly onClick: () => void;
  readonly variant?: 'default' | 'danger';
  readonly disabled?: boolean;
}

export interface DropdownMenuSeparator {
  readonly type: 'separator';
}

export type DropdownMenuEntry = DropdownMenuItem | DropdownMenuSeparator;

export interface DropdownMenuProps {
  readonly items: readonly DropdownMenuEntry[];
  readonly trigger?: ReactNode;
  readonly align?: 'left' | 'right';
}
