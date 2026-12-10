import { useEffect, useRef, useState } from 'react';

import type {
  DropdownMenuEntry,
  DropdownMenuItem,
} from '#shared/ui/DropdownMenu/types';

interface DropdownMenuSeparatorAction {
  readonly key: string;
  readonly kind: 'separator';
}

interface DropdownMenuItemAction {
  readonly key: string;
  readonly kind: 'item';
  readonly item: DropdownMenuItem;
  readonly className: string;
  readonly onClick: (event: React.MouseEvent<HTMLButtonElement>) => void;
}

type DropdownMenuAction = DropdownMenuSeparatorAction | DropdownMenuItemAction;

interface DropdownMenuPosition {
  readonly top: number;
  readonly left: number;
}

interface UseDropdownMenuOptions {
  readonly items: readonly DropdownMenuEntry[];
  readonly align: 'left' | 'right';
}

interface DropdownMenuViewModel {
  readonly open: boolean;
  readonly buttonRef: React.RefObject<HTMLButtonElement | null>;
  readonly menuRef: React.RefObject<HTMLDivElement | null>;
  readonly positionStyle: DropdownMenuPosition;
  readonly actions: readonly DropdownMenuAction[];
  readonly handleToggle: (event: React.MouseEvent<HTMLButtonElement>) => void;
}

export const useDropdownMenu = ({
  items,
  align,
}: UseDropdownMenuOptions): DropdownMenuViewModel => {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<DropdownMenuPosition>({
    top: 0,
    left: 0,
  });

  useEffect(() => {
    if (!open) {
      return;
    }

    const handleClick = (event: MouseEvent): void => {
      if (!(event.target instanceof Node)) {
        return;
      }

      if (
        menuRef.current &&
        !menuRef.current.contains(event.target) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => {
      document.removeEventListener('mousedown', handleClick);
    };
  }, [open]);

  const handleToggle = (event: React.MouseEvent<HTMLButtonElement>): void => {
    event.stopPropagation();
    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setPosition({
        top: rect.bottom + 4,
        left: align === 'right' ? rect.right - 140 : rect.left,
      });
    }

    setOpen(!open);
  };

  const actions = items.map((item, index): DropdownMenuAction => {
    if ('type' in item) {
      return { key: `sep-${String(index)}`, kind: 'separator' };
    }

    const itemClassName =
      item.variant === 'danger'
        ? 'text-expense hover:bg-expense-soft'
        : 'text-foreground hover:bg-surface-3';
    const className = item.disabled
      ? 'cursor-not-allowed text-subtle opacity-50'
      : itemClassName;
    const onClick = (event: React.MouseEvent<HTMLButtonElement>): void => {
      event.stopPropagation();
      if (!item.disabled) {
        item.onClick();
        setOpen(false);
      }
    };

    return { key: item.label, kind: 'item', item, className, onClick };
  });

  return {
    open,
    buttonRef,
    menuRef,
    positionStyle: position,
    actions,
    handleToggle,
  };
};
