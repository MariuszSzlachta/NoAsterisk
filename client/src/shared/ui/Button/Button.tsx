import type { ButtonHTMLAttributes, ReactNode } from 'react';

import { SIZE_CLASSES } from '#shared/ui/Button/size-classes';
import { VARIANT_CLASSES } from '#shared/ui/Button/variant-classes';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive';
type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
  readonly icon?: ReactNode;
  readonly children?: ReactNode;
}

export const Button = ({
  variant = 'primary',
  size = 'md',
  icon,
  children,
  className = '',
  ...props
}: ButtonProps): React.JSX.Element => {
  const isIconOnly = size === 'icon' || (!children && icon);
  const sizeClass = isIconOnly ? SIZE_CLASSES.icon : SIZE_CLASSES[size];

  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-md border font-medium transition-colors disabled:pointer-events-none disabled:opacity-50 ${VARIANT_CLASSES[variant]} ${sizeClass} ${className}`}
      {...props}
    >
      {icon}
      {children}
    </button>
  );
};
