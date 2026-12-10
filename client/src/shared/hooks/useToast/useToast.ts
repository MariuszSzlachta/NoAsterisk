// ═══════════════════════════════════════════════════════════════════
// Shared — useToast Hook (Zustand store for toast notifications)
// ═══════════════════════════════════════════════════════════════════

import { create } from 'zustand';

import { AUTO_DISMISS_MS } from '#shared/hooks/useToast/auto-dismiss-ms';
import type { ToastItem, ToastKind } from '#shared/hooks/useToast/types';

interface ToastState {
  readonly toasts: ReadonlyArray<ToastItem>;
  readonly addToast: (message: string, kind: ToastKind) => void;
  readonly removeToast: (id: string) => void;
}

// ─── Store ───────────────────────────────────────────────────────

export const useToast = create<ToastState>((set) => ({
  toasts: [],

  addToast: (message, kind) => {
    const id = crypto.randomUUID();
    set((state) => ({ toasts: [...state.toasts, { id, message, kind }] }));

    setTimeout(() => {
      set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
    }, AUTO_DISMISS_MS);
  },

  removeToast: (id) => {
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
  },
}));
