import { BACKEND_DEV_API_URL } from "@/constants/ports";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? BACKEND_DEV_API_URL;

export const API_ROUTES = {
  trimestre: {
    list: "/trimestre",
  },
  anuncio: {
    list: "/anuncio",
  },
  auth: {
    login: "/auth/login",
    refresh: "/auth/refresh",
    logout: "/auth/logout",
    me: "/auth/me",
    changePassword: "/auth/change-password",
    register: "/auth/register",
  },
  rol: {
    list: "/rol",
    byId: (id: number) => `/rol/${id}`,
  },
  usuario: {
    list: "/usuario",
    byId: (id: number) => `/usuario/${id}`,
    resetPassword: (id: number) => `/usuario/${id}/reset-password`,
  },
  administrador: {
    list: "/administrador",
    byId: (id: number) => `/administrador/${id}`,
  },
  docente: {
    list: "/docente",
    byId: (id: number) => `/docente/${id}`,
  },
  estudiante: {
    list: "/estudiante",
    byId: (id: number) => `/estudiante/${id}`,
  },
  tutor: {
    list: "/tutor",
    byId: (id: number) => `/tutor/${id}`,
  },
  supervisa: {
    list: "/supervisa",
    misEstudiantes: "/supervisa/mis-estudiantes",
    estudianteSupervisado: (idEstudiante: number) =>
      `/supervisa/estudiantes/${idEstudiante}`,
    byEstudiante: (id: number) => `/supervisa/estudiante/${id}`,
    byTutor: (id: number) => `/supervisa/tutor/${id}`,
    pair: (idEstudiante: number, idTutor: number) =>
      `/supervisa/estudiante/${idEstudiante}/tutor/${idTutor}`,
  },
} as const;