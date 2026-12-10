import { create } from 'zustand';

interface VaultSyncRecoveryState {
  readonly notice:
    | { readonly generation: number; readonly revision: number }
    | undefined;
  readonly setNotice: (notice: VaultSyncRecoveryState['notice']) => void;
}

export const useVaultSyncRecovery = create<VaultSyncRecoveryState>((set) => ({
  notice: undefined,
  setNotice: (notice) => {
    set({ notice });
  },
}));
