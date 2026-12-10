import { CheckCircle, Info, XCircle } from 'lucide-react';

import type { ToastKind } from '#shared/hooks/useToast';

interface ToastKindConfig {
  readonly icon: React.ReactNode;
  readonly containerClass: string;
}

export const KIND_CONFIG: Record<ToastKind, ToastKindConfig> = {
  success: {
    icon: <CheckCircle size={16} className="text-income" />,
    containerClass: 'border-income/30',
  },
  error: {
    icon: <XCircle size={16} className="text-expense" />,
    containerClass: 'border-expense/30',
  },
  info: {
    icon: <Info size={16} className="text-primary" />,
    containerClass: 'border-primary/30',
  },
};
