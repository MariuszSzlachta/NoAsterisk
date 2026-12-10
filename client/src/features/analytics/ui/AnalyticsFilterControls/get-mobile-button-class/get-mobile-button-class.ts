export const getMobileButtonClass = (active: boolean): string =>
  `min-h-12 rounded-md px-3 py-3 text-sm font-medium transition-colors ${
    active
      ? 'bg-primary text-primary-foreground'
      : 'bg-surface-2 text-muted-foreground hover:text-foreground'
  }`;
