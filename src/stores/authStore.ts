import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AuthState {
  permissions: string[];
  setPermissions: (perms: string[]) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      permissions: [],
      setPermissions: (perms) => set({ permissions: perms }),
    }),
    {
      name: 'auth-storage', 
      partialize: (state) => ({ permissions: state.permissions }), 
    }
  )
);
