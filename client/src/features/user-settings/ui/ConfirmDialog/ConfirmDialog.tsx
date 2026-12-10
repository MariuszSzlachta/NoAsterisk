// User Settings — ConfirmDialog Component

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertTriangle } from 'lucide-react';

import type { ConfirmDialogProps } from '#features/user-settings/ui/ConfirmDialog/confirm-dialog-props';
import { Button } from '#shared/ui/Button';
import { Input } from '#shared/ui/Input';

export const ConfirmDialog = ({
  title,
  description,
  confirmText,
  confirmButtonLabel,
  onConfirm,
  onCancel,
  extraFields,
}: ConfirmDialogProps): React.JSX.Element => {
  const { t } = useTranslation();
  const [inputValue, setInputValue] = useState('');
  const dialogRef = useRef<HTMLDivElement>(null);
  const extraFieldInputs = useMemo(
    () =>
      extraFields?.map((field) => ({
        ...field,
        handleChange: (event: React.ChangeEvent<HTMLInputElement>): void => {
          field.onChange(event.target.value);
        },
      })),
    [extraFields],
  );

  const handleInputValueChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>): void => {
      setInputValue(event.target.value);
    },
    [],
  );

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') {
        onCancel();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    dialogRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onCancel]);

  const isConfirmEnabled = inputValue === confirmText;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-background/80 backdrop-blur-sm"
        onClick={onCancel}
        role="presentation"
      />
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="relative mx-4 w-full max-w-[440px] rounded-xl border border-border bg-surface p-6 shadow-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
      >
        <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-expense-soft">
          <AlertTriangle
            size={20}
            className="text-expense"
            aria-hidden="true"
          />
        </div>

        <h2
          id="confirm-dialog-title"
          className="mb-1 text-base font-semibold text-foreground"
        >
          {title}
        </h2>
        <p className="mb-4 text-sm text-muted-foreground">{description}</p>

        {extraFieldInputs?.map((field) => (
          <div key={field.label} className="mb-3">
            <Input
              label={field.label}
              type={field.type}
              placeholder={field.placeholder}
              value={field.value}
              onChange={field.handleChange}
            />
          </div>
        ))}

        <div className="mb-4">
          <Input
            label={t('settings.confirmDialog.inputLabel', {
              text: confirmText,
            })}
            value={inputValue}
            onChange={handleInputValueChange}
            placeholder={confirmText}
            className="font-mono"
          />
        </div>

        <div className="flex items-center justify-end gap-2">
          <Button variant="ghost" onClick={onCancel}>
            {t('settings.confirmDialog.cancel')}
          </Button>
          <Button
            variant="destructive"
            onClick={onConfirm}
            disabled={!isConfirmEnabled}
          >
            {confirmButtonLabel}
          </Button>
        </div>
      </div>
    </div>
  );
};
