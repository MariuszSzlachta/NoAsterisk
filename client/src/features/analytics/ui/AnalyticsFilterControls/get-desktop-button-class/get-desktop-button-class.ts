export const getDesktopButtonClass = (active: boolean): string =>
  `rounded-md px-2 py-1 text-xs font-medium transition-colors ${
    active
      ? 'bg-primary text-white'
      : 'bg-surface-2 text-muted-foreground hover:text-foreground'
  }`;
