/** Sesión del dashboard (cliente). Autenticación por cookies httpOnly vía /api. */
import { create } from "zustand";
import { persist } from "zustand/middleware";

import { authService } from "@/services/auth.service";
import type { AuthResponse, UsuarioPublico } from "@/types";

let syncInFlight: Promise<void> | null = null;
let probeInFlight: Promise<boolean> | null = null;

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
  probeCookieSession: () => Promise<boolean>;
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

      setSession: (data) => {
        void import("@/stores/tutor.store").then(({ useTutorStore }) => {
          useTutorStore.getState().clear();
        });
        set({
          usuario: data.usuario,
          accessToken: data.accessToken ?? null,
          refreshToken: data.refreshToken ?? null,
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
          refreshToken: null,
        });
      },

      syncSession: async () => {
        if (get().usuario == null) {
          return;
        }
        if (syncInFlight) {
          return syncInFlight;
        }

        syncInFlight = (async () => {
          const teniaUsuario = get().usuario != null;
          try {
            const perfil = await authService.me();
            set({ usuario: perfil });
          } catch {
            try {
              const data = await authService.refresh();
              set({
                usuario: data.usuario,
                accessToken: data.accessToken ?? null,
                refreshToken: data.refreshToken ?? null,
              });
            } catch {
              if (teniaUsuario) {
                get().clearSession();
              }
            }
          }
        })().finally(() => {
          syncInFlight = null;
        });

        return syncInFlight;
      },

      probeCookieSession: async () => {
        if (probeInFlight) {
          return probeInFlight;
        }
        probeInFlight = (async () => {
          try {
            const data = await authService.refresh();
            get().setSession(data);
            return true;
          } catch {
            return false;
          }
        })().finally(() => {
          probeInFlight = null;
        });
        return probeInFlight;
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
      name: "auth-store",
      partialize: (state) => ({ usuario: state.usuario }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);