export interface FilterTab {
  readonly id: string;
  readonly label: string;
  readonly count?: number;
}

export interface FilterTabsProps {
  readonly tabs: readonly FilterTab[];
  readonly activeTab: string;
  readonly onTabChange: (id: string) => void;
  readonly className?: string;
}
