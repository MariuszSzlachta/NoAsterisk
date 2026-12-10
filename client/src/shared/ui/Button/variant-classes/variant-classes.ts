type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive';

export const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'border-transparent bg-primary text-primary-foreground hover:bg-primary/90',
  secondary:
    'border-border-strong bg-surface text-foreground hover:bg-surface-2',
  ghost:
    'border-transparent bg-transparent text-muted-foreground hover:bg-surface-2',
  destructive:
    'border-transparent bg-expense-soft text-expense hover:bg-expense-soft/80',
};
