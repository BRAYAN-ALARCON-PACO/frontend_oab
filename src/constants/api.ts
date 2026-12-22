import { BACKEND_DEV_API_URL } from "@/constants/ports";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? BACKEND_DEV_API_URL;

/** Rutas BFF en el dominio de la app (cookies httpOnly). */
export const BFF_AUTH_ROUTES = {
  login: "/api/auth/login",
  refresh: "/api/auth/refresh",
  logout: "/api/auth/logout",
  me: "/api/auth/me",
} as const;

export const API_ROUTES = {
  trimestre: {
    list: "/trimestre",
  },
  anuncio: {
    list: "/anuncio",
  },
  comunicado: {
    list: "/comunicado",
    paralelo: (idGrado: number, idParalelo: number) =>
      `/comunicado/paralelo/${idGrado}/${idParalelo}`,
    tutorEstudiante: (idEstudiante: number, idMateria?: number) => {
      const base = `/comunicado/tutor/estudiantes/${idEstudiante}`;
      if (idMateria == null) return base;
      return `${base}?idMateria=${idMateria}`;
    },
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
    miResumen: "/estudiante/mi-resumen",
    misNotas: (idTrimestre?: number) => {
      const base = "/estudiante/mis-notas";
      if (idTrimestre == null) return base;
      return `${base}?idTrimestre=${idTrimestre}`;
    },
    miAsistencia: (params?: { mes?: string; estado?: string }) => {
      const base = "/estudiante/mi-asistencia";
      const query = new URLSearchParams();
      if (params?.mes) query.set("mes", params.mes);
      if (params?.estado) query.set("estado", params.estado);
      const qs = query.toString();
      return qs ? `${base}?${qs}` : base;
    },
    misObservaciones: (params?: { tipo?: string; idMateria?: number }) => {
      const base = "/estudiante/mis-observaciones";
      const query = new URLSearchParams();
      if (params?.tipo) query.set("tipo", params.tipo);
      if (params?.idMateria != null) {
        query.set("idMateria", String(params.idMateria));
      }
      const qs = query.toString();
      return qs ? `${base}?${qs}` : base;
    },
    misCitaciones: (estado?: string) => {
      const base = "/estudiante/mis-citaciones";
      if (!estado) return base;
      return `${base}?estado=${estado}`;
    },
    misComunicados: (idMateria?: number) => {
      const base = "/estudiante/mis-comunicados";
      if (idMateria == null) return base;
      return `${base}?idMateria=${idMateria}`;
    },
    miHorario: "/estudiante/mi-horario",
    misAlertas: "/estudiante/mis-alertas",
    orientacion: {
      catalogo: "/estudiante/orientacion/catalogo",
      misRespuestas: "/estudiante/orientacion/mis-respuestas",
      respuestas: "/estudiante/orientacion/respuestas",
      resultados: "/estudiante/orientacion/resultados",
    },
    miInformeVocacional: "/estudiante/mi-informe-vocacional",
  },
  tutor: {
    list: "/tutor",
    byId: (id: number) => `/tutor/${id}`,
  },
  dicta: {
    horarioTutor: (idEstudiante: number) =>
      `/dicta/tutor/estudiantes/${idEstudiante}`,
  },
  evaluacion: {
    notasTutor: (idEstudiante: number, idTrimestre?: number) => {
      const base = `/evaluacion/tutor/estudiantes/${idEstudiante}`;
      if (idTrimestre == null) return base;
      return `${base}?idTrimestre=${idTrimestre}`;
    },
  },
  asistencia: {
    tutorEstudiante: (
      idEstudiante: number,
      params?: { mes?: string; estado?: string },
    ) => {
      const base = `/asistencia/tutor/estudiantes/${idEstudiante}`;
      const query = new URLSearchParams();
      if (params?.mes) query.set("mes", params.mes);
      if (params?.estado) query.set("estado", params.estado);
      const qs = query.toString();
      return qs ? `${base}?${qs}` : base;
    },
  },
  permiso: {
    tutorEstudiante: (idEstudiante: number) =>
      `/permiso/tutor/estudiantes/${idEstudiante}`,
    crear: "/permiso",
    eliminar: (id: number) => `/permiso/${id}`,
  },
  imagen: {
    evidencia: "/imagen/evidencia",
  },
  observacion: {
    tutorEstudiante: (
      idEstudiante: number,
      params?: { tipo?: string; idMateria?: number },
    ) => {
      const base = `/observacion/tutor/estudiantes/${idEstudiante}`;
      const query = new URLSearchParams();
      if (params?.tipo) query.set("tipo", params.tipo);
      if (params?.idMateria != null) {
        query.set("idMateria", String(params.idMateria));
      }
      const qs = query.toString();
      return qs ? `${base}?${qs}` : base;
    },
  },
  citacion: {
    tutorEstudiante: (idEstudiante: number, estado?: string) => {
      const base = `/citacion/tutor/estudiantes/${idEstudiante}`;
      if (!estado) return base;
      return `${base}?estado=${estado}`;
    },
  },
  notificacion: {
    mias: (tipo?: string) => {
      const base = "/notificacion/mias";
      if (!tipo) return base;
      return `${base}?tipo=${tipo}`;
    },
  },
  supervisa: {
    list: "/supervisa",
    misEstudiantes: "/supervisa/mis-estudiantes",
    panelInicio: "/supervisa/mis-estudiantes/panel-inicio",
    resumenEstudiante: (idEstudiante: number) =>
      `/supervisa/estudiantes/${idEstudiante}/resumen`,
    estudianteSupervisado: (idEstudiante: number) =>
      `/supervisa/estudiantes/${idEstudiante}`,
    byEstudiante: (id: number) => `/supervisa/estudiante/${id}`,
    byTutor: (id: number) => `/supervisa/tutor/${id}`,
    pair: (idEstudiante: number, idTutor: number) =>
      `/supervisa/estudiante/${idEstudiante}/tutor/${idTutor}`,
  },
} as const;