// ═══════════════════════════════════════════════════════════════════
// Shared — Toast Component (renders all active toasts)
// ═══════════════════════════════════════════════════════════════════

import { useTranslation } from 'react-i18next';
import { X } from 'lucide-react';

import { useToast } from '#shared/hooks/useToast';
import { handleToastRemoveClick } from '#shared/ui/Toast/handle-toast-remove-click';
import { KIND_CONFIG } from '#shared/ui/Toast/kind-config';

// ─── Component ───────────────────────────────────────────────────

export const ToastContainer = (): React.JSX.Element | null => {
  const { t } = useTranslation();
  const toasts = useToast((s) => s.toasts);

  if (toasts.length === 0) {
    return null;
  }

  return (
    <div
      className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2"
      aria-live="polite"
      aria-atomic="false"
    >
      {toasts.map((toast) => {
        const config = KIND_CONFIG[toast.kind];
        return (
          <div
            key={toast.id}
            className={`flex items-center gap-2 rounded-lg border bg-surface px-4 py-3 shadow-card ${config.containerClass}`}
            role="alert"
          >
            <span aria-hidden="true">{config.icon}</span>
            <span className="text-sm text-foreground">{toast.message}</span>
            <button
              type="button"
              data-toast-id={toast.id}
              onClick={handleToastRemoveClick}
              className="ml-2 text-subtle transition-colors hover:text-foreground"
              aria-label={t('settings.confirmDialog.closeLabel')}
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
};
