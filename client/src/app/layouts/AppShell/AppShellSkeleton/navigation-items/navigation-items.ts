interface NavigationItem {
  readonly id: string;
  readonly width: string;
}

export const NAVIGATION_ITEMS: ReadonlyArray<NavigationItem> = [
  { id: 'dashboard', width: 'w-28' },
  { id: 'transactions', width: 'w-32' },
  { id: 'import', width: 'w-24' },
  { id: 'budgets', width: 'w-28' },
  { id: 'analytics', width: 'w-24' },
  { id: 'rules', width: 'w-20' },
];
