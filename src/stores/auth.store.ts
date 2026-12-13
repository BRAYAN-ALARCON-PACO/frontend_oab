import { create } from "zustand";
import { persist } from "zustand/middleware";

import { authService } from "@/services/auth.service";
import type { AuthResponse, UsuarioPublico } from "@/types";

type AuthState = {
  usuario: UsuarioPublico | null;
  accessToken: string | null;
  refreshToken: string | null;
  _hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  setSession: (data: AuthResponse) => void;
  setUsuario: (usuario: UsuarioPublico) => void;
  clearSession: () => void;
  syncSession: () => Promise<void>;
  logout: () => Promise<void>;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      usuario: null,
      accessToken: null,
      refreshToken: null,
      _hasHydrated: false,

      setHasHydrated: (value) => set({ _hasHydrated: value }),

      setSession: (data) =>
        set({
          usuario: data.usuario,
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
        }),

      setUsuario: (usuario) => set({ usuario }),

      clearSession: () =>
        set({
          usuario: null,
          accessToken: null,
          refreshToken: null,
        }),

      syncSession: async () => {
        const { accessToken, refreshToken } = get();
        if (!accessToken && !refreshToken) return;
        try {
          const usuario = await authService.me();
          set({ usuario });
        } catch {
          get().clearSession();
        }
      },

      logout: async () => {
        try {
          await authService.logout();
        } catch {
          /* token expirado o sin red */
        } finally {
          get().clearSession();
        }
      },
    }),
    {
      name: "oab-auth",
      partialize: (state) => ({
        usuario: state.usuario,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);