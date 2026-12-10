interface TooltipConfig {
  readonly classes: string;
  readonly defaultFlipThreshold: number;
  readonly defaultEdgeGap: number;
  readonly defaultMaxWidth: number;
  readonly defaultTextClass: string;
  readonly gap: number;
}

export const TOOLTIP_CONFIG: TooltipConfig = {
  classes:
    'pointer-events-none fixed z-[9999] rounded-md bg-surface-3 px-2.5 py-1.5 text-foreground shadow-card',
  defaultFlipThreshold: 60,
  defaultEdgeGap: 8,
  defaultMaxWidth: 192,
  defaultTextClass: 'text-xs',
  gap: 8,
};
