import { BADGE_COLOR_CLASSES } from '#shared/ui/Badge/color-classes';
import type { BadgeProps } from '#shared/ui/Badge/types';

export const Badge = ({
  variant = 'soft',
  color = 'neutral',
  dot = true,
  children,
  className = '',
}: BadgeProps): React.JSX.Element => {
  const colorClasses = BADGE_COLOR_CLASSES[color][variant];
  const borderBase =
    variant === 'outline' ? 'border' : 'border border-transparent';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md py-1 pl-2 pr-2.5 text-xs font-medium ${borderBase} ${colorClasses} ${className}`}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-sm bg-current" />}
      {children}
    </span>
  );
};
