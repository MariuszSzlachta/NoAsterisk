import { createPortal } from 'react-dom';

import { KebabIcon } from '#shared/ui/DropdownMenu/KebabIcon';
import type { DropdownMenuProps } from '#shared/ui/DropdownMenu/types';
import { useDropdownMenu } from '#shared/ui/DropdownMenu/useDropdownMenu';

export const DropdownMenu = ({
  items,
  trigger,
  align = 'right',
}: DropdownMenuProps): React.JSX.Element => {
  const { open, buttonRef, menuRef, positionStyle, actions, handleToggle } =
    useDropdownMenu({ items, align });

  return (
    <>
      <button
        ref={buttonRef}
        className="flex h-7 w-7 items-center justify-center rounded-md text-subtle outline-none transition-colors hover:bg-surface-3 hover:text-foreground"
        onClick={handleToggle}
      >
        {trigger ?? <KebabIcon />}
      </button>
      {open &&
        createPortal(
          <div
            ref={menuRef}
            className="fixed z-[9999] min-w-[140px] rounded-lg border border-border bg-surface p-1 shadow-card"
            style={positionStyle}
          >
            {actions.map((action) => {
              if (action.kind === 'separator') {
                return <div key={action.key} className="my-1 h-px bg-border" />;
              }

              return (
                <button
                  key={action.key}
                  disabled={action.item.disabled}
                  className={`flex w-full items-center gap-2 rounded-md px-3 py-1.5 text-left text-xs outline-none ${action.className}`}
                  onClick={action.onClick}
                >
                  {action.item.icon}
                  {action.item.label}
                </button>
              );
            })}
          </div>,
          document.body,
        )}
    </>
  );
};
