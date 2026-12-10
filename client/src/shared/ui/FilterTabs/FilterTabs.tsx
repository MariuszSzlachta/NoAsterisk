import { useCallback } from 'react';

import type { FilterTabsProps } from '#shared/ui/FilterTabs/types';

export const FilterTabs = ({
  tabs,
  activeTab,
  onTabChange,
  className = '',
}: FilterTabsProps): React.JSX.Element => {
  const handleTabClick = useCallback(
    (event: React.MouseEvent<HTMLDivElement>): void => {
      const tabButton =
        event.target instanceof Element
          ? event.target.closest<HTMLButtonElement>('button[data-tab-id]')
          : null;
      const tabId = tabButton?.dataset.tabId;
      if (tabId !== undefined) {
        onTabChange(tabId);
      }
    },
    [onTabChange],
  );

  return (
    <div
      role="tablist"
      className={`flex gap-2 ${className}`}
      onClick={handleTabClick}
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            data-tab-id={tab.id}
            role="tab"
            aria-selected={isActive}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
              isActive
                ? 'bg-primary text-primary-foreground'
                : 'bg-surface-2 text-muted-foreground hover:bg-surface-3'
            }`}
          >
            {tab.label}
            {tab.count !== undefined && (
              <span
                className={`tabular-nums ${
                  isActive ? 'text-primary-foreground/80' : 'text-subtle'
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
