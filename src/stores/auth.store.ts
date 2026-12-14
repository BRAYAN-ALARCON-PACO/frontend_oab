/** Sesión del dashboard (cliente). Cliente HTTP autenticado: `src/services/api.ts`. */
import { create } from "zustand";
import { persist } from "zustand/middleware";

import { authService } from "@/services/auth.service";
import type { AuthResponse, UsuarioPublico } from "@/types";

type AuthState = {
  usuario: UsuarioPublico | null;
  /** Solo en memoria (no se persiste); la renovación usa cookie httpOnly vía BFF. */
  accessToken: string | null;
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
      _hasHydrated: false,

      setHasHydrated: (value) => set({ _hasHydrated: value }),

      setSession: (data) => {
        void import("@/stores/tutor.store").then(({ useTutorStore }) => {
          useTutorStore.getState().clear();
        });
        set({
          usuario: data.usuario,
          accessToken: data.accessToken,
        });
      },

      setUsuario: (usuario) => set({ usuario }),

      clearSession: () => {
        void import("@/stores/tutor.store").then(({ useTutorStore }) => {
          useTutorStore.getState().clear();
        });
        set({
          usuario: null,
          accessToken: null,
        });
      },

      syncSession: async () => {
        const { usuario, accessToken } = get();
        if (!usuario && !accessToken) return;
        try {
          if (!accessToken) {
            const data = await authService.refresh();
            set({ accessToken: data.accessToken, usuario: data.usuario });
            return;
          }
          const perfil = await authService.me();
          set({ usuario: perfil });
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
          const { limpiarUltimoEstudiante } = await import(
            "@/features/tutor/actions"
          );
          await limpiarUltimoEstudiante().catch(() => undefined);
          get().clearSession();
        }
      },
    }),
    {
      name: "oab-auth",
      partialize: (state) => ({
        usuario: state.usuario,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);