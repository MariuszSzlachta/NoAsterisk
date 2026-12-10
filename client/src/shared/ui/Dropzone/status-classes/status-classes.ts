import type { DropzoneStatus } from '#shared/ui/Dropzone/types';

export const DROPZONE_STATUS_CLASSES: Record<DropzoneStatus, string> = {
  idle: 'border-border-strong bg-surface-2',
  dragover: 'border-primary bg-primary/5',
  error: 'border-expense bg-expense-soft/10',
};
