import type { InputHTMLAttributes } from 'react';

import { LABEL_WHITESPACE_PATTERN } from '#shared/ui/Checkbox/label-whitespace';

interface CheckboxProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type'
> {
  readonly indeterminate?: boolean;
  readonly label?: string;
}

export const Checkbox = ({
  indeterminate = false,
  label,
  className = '',
  id,
  ...props
}: CheckboxProps): React.JSX.Element => {
  const inputId =
    id ?? label?.toLowerCase().replace(LABEL_WHITESPACE_PATTERN, '-');

  return (
    <label
      className={`inline-flex items-center gap-2 text-sm text-foreground ${className}`}
    >
      <input
        type="checkbox"
        id={inputId}
        aria-checked={indeterminate ? 'mixed' : undefined}
        data-indeterminate={indeterminate ? 'true' : undefined}
        className="peer sr-only"
        {...props}
      />
      <span
        aria-hidden="true"
        className="relative flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border border-border-strong bg-surface transition-colors after:absolute after:left-1.5 after:top-0.5 after:hidden after:h-2 after:w-1 after:rotate-45 after:border-r-2 after:border-b-2 after:border-primary-foreground after:content-[''] peer-checked:border-primary peer-checked:bg-primary peer-checked:after:block peer-focus-visible:outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-primary/40 peer-disabled:cursor-not-allowed peer-disabled:opacity-50 peer-data-[indeterminate=true]:border-primary peer-data-[indeterminate=true]:bg-primary peer-data-[indeterminate=true]:after:left-1 peer-data-[indeterminate=true]:after:top-1.5 peer-data-[indeterminate=true]:after:block peer-data-[indeterminate=true]:after:h-0.5 peer-data-[indeterminate=true]:after:w-2 peer-data-[indeterminate=true]:after:rotate-0 peer-data-[indeterminate=true]:after:border-r-0"
      />
      {label && <span>{label}</span>}
    </label>
  );
};
