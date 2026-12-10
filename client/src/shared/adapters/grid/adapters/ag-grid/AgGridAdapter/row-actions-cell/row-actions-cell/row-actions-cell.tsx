import { useMemo } from 'react';

import type { RowAction } from '#shared/adapters/grid/ports/types';
import { DropdownMenu, type DropdownMenuEntry } from '#shared/ui/DropdownMenu';

interface RowActionsCellProps<TRow> {
  readonly data: TRow;
  readonly actions:
    | readonly RowAction<TRow>[]
    | ((row: TRow) => readonly RowAction<TRow>[]);
}

export const RowActionsCell = <TRow,>({
  data,
  actions,
}: RowActionsCellProps<TRow>): React.JSX.Element => {
  const resolvedActions =
    typeof actions === 'function' ? actions(data) : actions;
  const items = useMemo<readonly DropdownMenuEntry[]>(
    () =>
      resolvedActions.map((action) => ({
        label: action.label,
        icon: action.icon,
        variant: action.variant,
        disabled: action.disabled,
        onClick: () => {
          action.onClick(data);
        },
      })),
    [data, resolvedActions],
  );

  return (
    <div className="flex h-full items-center justify-center">
      <DropdownMenu items={items} />
    </div>
  );
};
