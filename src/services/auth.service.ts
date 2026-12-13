import { API_ROUTES } from "@/constants/api";
import type { NombreRol } from "@/constants/roles";
import { sanitizarPayloadRegistro } from "@/lib/payload-sanitize";
import type {
  AuthResponse,
  CambiarPasswordPayload,
  CredencialesLogin,
  MensajeApi,
  UsuarioPublico,
} from "@/types";
import { api } from "./api";

export const authService = {
  login(payload: CredencialesLogin) {
    return api
      .post<AuthResponse>(API_ROUTES.auth.login, {
        username: payload.username.trim(),
        password: payload.password,
      })
      .then((res) => res.data);
  },

  refresh(refreshToken: string) {
    return api
      .post<AuthResponse>(API_ROUTES.auth.refresh, { refreshToken })
      .then((res) => res.data);
  },

  logout() {
    return api.post<MensajeApi>(API_ROUTES.auth.logout).then((res) => res.data);
  },

  me() {
    return api.get<UsuarioPublico>(API_ROUTES.auth.me).then((res) => res.data);
  },

  cambiarPassword(payload: CambiarPasswordPayload) {
    return api
      .post<MensajeApi>(API_ROUTES.auth.changePassword, payload)
      .then((res) => res.data);
  },

  register(tipo: NombreRol, values: Record<string, unknown>) {
    const body = sanitizarPayloadRegistro({ ...values, tipo }, tipo);
    return api
      .post<UsuarioPublico>(API_ROUTES.auth.register, body)
      .then((res) => res.data);
  },
};