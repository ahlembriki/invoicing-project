import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AuthState {
  permissions: string[];
  setPermissions: (perms: string[]) => void;
  requirePasswordChange: boolean;
  setRequirePasswordChange: (value: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      permissions: [],
      setPermissions: (perms) => set({ permissions: perms }),
      requirePasswordChange: false,
      setRequirePasswordChange: (value) => set({ requirePasswordChange: value }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        permissions: state.permissions,
        requirePasswordChange: state.requirePasswordChange,
      }),
    }
  )
);
