import { useCallback } from 'react';

import { Checkbox } from '#shared/ui/Checkbox';
import type { DataTableProps } from '#shared/ui/DataTable/types';

export const DataTable = <TRow extends object>({
  columns,
  data,
  rowKey,
  selectable = false,
  selectedKeys = new Set(),
  onSelectionChange,
  className = '',
}: DataTableProps<TRow>): React.JSX.Element => {
  const resolvedSelectedKeys = selectedKeys;
  const allSelected =
    data.length > 0 &&
    data.every((row, i) => resolvedSelectedKeys.has(rowKey(row, i)));
  const someSelected = data.some((row, i) =>
    resolvedSelectedKeys.has(rowKey(row, i)),
  );

  const handleSelectionChange = useCallback(
    (event: React.ChangeEvent<HTMLDivElement>): void => {
      if (!onSelectionChange) {
        return;
      }

      const target = event.target;
      if (!(target instanceof HTMLInputElement)) {
        return;
      }

      if (target.dataset.selectAll === 'true') {
        onSelectionChange(
          allSelected
            ? new Set()
            : new Set(data.map((row, i) => rowKey(row, i))),
        );
        return;
      }

      const key = target.dataset.selectionKey;
      if (key === undefined) {
        return;
      }

      const next = new Set(resolvedSelectedKeys);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }

      onSelectionChange(next);
    },
    [allSelected, data, onSelectionChange, resolvedSelectedKeys, rowKey],
  );

  return (
    <div
      className={`overflow-x-auto ${className}`}
      onChange={handleSelectionChange}
    >
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left text-xs font-medium uppercase text-muted-foreground">
            {selectable && (
              <th className="w-10 px-3 py-2">
                <Checkbox
                  checked={allSelected}
                  indeterminate={someSelected && !allSelected}
                  data-select-all="true"
                  aria-label="Zaznacz wszystkie"
                />
              </th>
            )}
            {columns.map((col) => (
              <th key={col.key} className={`px-3 py-2 ${col.className ?? ''}`}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => {
            const key = rowKey(row, i);
            const isSelected = resolvedSelectedKeys.has(key);
            return (
              <tr
                key={key}
                className={`border-b border-border/50 transition-colors ${
                  isSelected ? 'bg-primary/5' : 'hover:bg-surface-2'
                }`}
              >
                {selectable && (
                  <td className="w-10 px-3 py-2">
                    <Checkbox
                      checked={isSelected}
                      data-selection-key={key}
                      aria-label={`Zaznacz wiersz ${String(i + 1)}`}
                    />
                  </td>
                )}
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-3 py-2 ${col.className ?? ''}`}
                  >
                    {col.render
                      ? col.render(row, i)
                      : String(
                          Object.entries(row).find(
                            ([key]) => key === col.key,
                          )?.[1] ?? '',
                        )}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
