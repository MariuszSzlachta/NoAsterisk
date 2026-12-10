import { useCallback, useEffect, useId } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface ModalProps {
  readonly isOpen: boolean;
  readonly title: string;
  readonly closeLabel: string;
  readonly onClose: () => void;
  readonly children: React.ReactNode;
  readonly className?: string;
  readonly placement?: 'center' | 'bottom';
}

export const Modal = ({
  isOpen,
  title,
  closeLabel,
  onClose,
  children,
  className = '',
  placement = 'center',
}: ModalProps): React.JSX.Element | null => {
  const titleId = useId();
  const handleBackdropMouseDown = useCallback(
    (event: React.MouseEvent<HTMLDivElement>): void => {
      if (event.target === event.currentTarget) {
        onClose();
      }
    },
    [onClose],
  );

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return createPortal(
    <div
      className={`fixed inset-0 z-50 flex bg-background/80 backdrop-blur-sm ${
        placement === 'bottom'
          ? 'items-end justify-center p-0 sm:items-center sm:p-4'
          : 'items-center justify-center p-4'
      }`}
      role="presentation"
      onMouseDown={handleBackdropMouseDown}
    >
      <div
        className={`relative w-full max-w-md rounded-lg border border-border bg-surface p-6 shadow-card ${className}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div className="mb-6 flex items-center justify-between">
          <h2 id={titleId} className="text-lg font-semibold text-foreground">
            {title}
          </h2>
          <button
            type="button"
            className="rounded-sm p-1 text-muted-foreground transition-colors hover:text-foreground"
            onClick={onClose}
            aria-label={closeLabel}
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
};
