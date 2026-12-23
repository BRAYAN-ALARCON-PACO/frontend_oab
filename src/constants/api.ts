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
    docente: (idUsuarioDocente: number) =>
      `/comunicado/docente/${idUsuarioDocente}`,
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
    miContexto: (gestion?: number) => {
      const base = "/docente/mi-contexto";
      if (gestion == null) return base;
      return `${base}?gestion=${gestion}`;
    },
    miHorario: (gestion?: number) => {
      const base = "/docente/mi-horario";
      if (gestion == null) return base;
      return `${base}?gestion=${gestion}`;
    },
    miInicio: (gestion?: number) => {
      const base = "/docente/mi-inicio";
      if (gestion == null) return base;
      return `${base}?gestion=${gestion}`;
    },
    estudiantesCurso: (
      idGrado: number,
      idParalelo: number,
      gestion?: number,
    ) => {
      const base = `/docente/cursos/${idGrado}/${idParalelo}/estudiantes`;
      if (gestion == null) return base;
      return `${base}?gestion=${gestion}`;
    },
    permisosCurso: (
      idGrado: number,
      idParalelo: number,
      params?: {
        gestion?: number;
        fecha?: string;
        desde?: string;
        hasta?: string;
        alcance?: "todos" | "vigentes";
      },
    ) => {
      const base = `/docente/cursos/${idGrado}/${idParalelo}/permisos-asistencia`;
      const query = new URLSearchParams();
      if (params?.gestion != null) query.set("gestion", String(params.gestion));
      if (params?.fecha) query.set("fecha", params.fecha);
      if (params?.desde) query.set("desde", params.desde);
      if (params?.hasta) query.set("hasta", params.hasta);
      if (params?.alcance) query.set("alcance", params.alcance);
      const qs = query.toString();
      return qs ? `${base}?${qs}` : base;
    },
    estudiantesMateria: (
      idMateria: number,
      params?: { gestion?: number; idGrado?: number; idParalelo?: number },
    ) => {
      const base = `/docente/materias/${idMateria}/estudiantes`;
      const query = new URLSearchParams();
      if (params?.gestion != null) query.set("gestion", String(params.gestion));
      if (params?.idGrado != null) query.set("idGrado", String(params.idGrado));
      if (params?.idParalelo != null) {
        query.set("idParalelo", String(params.idParalelo));
      }
      const qs = query.toString();
      return qs ? `${base}?${qs}` : base;
    },
    asistenciaParaleloFecha: (
      idGrado: number,
      idParalelo: number,
      fecha: string,
      gestion?: number,
    ) => {
      const query = new URLSearchParams({ fecha });
      if (gestion != null) query.set("gestion", String(gestion));
      return `/docente/cursos/${idGrado}/${idParalelo}/asistencia?${query.toString()}`;
    },
    libretaTrimestre: (
      idGrado: number,
      idParalelo: number,
      idMateria: number,
      idTrimestre: number,
      gestion?: number,
    ) => {
      const base = `/docente/cursos/${idGrado}/${idParalelo}/materias/${idMateria}/trimestres/${idTrimestre}/libreta`;
      if (gestion == null) return base;
      return `${base}?gestion=${gestion}`;
    },
    boletinMateria: (
      idGrado: number,
      idParalelo: number,
      idMateria: number,
      gestion?: number,
    ) => {
      const base = `/docente/cursos/${idGrado}/${idParalelo}/materias/${idMateria}/boletin`;
      if (gestion == null) return base;
      return `${base}?gestion=${gestion}`;
    },
    alertasMateria: (
      idMateria: number,
      params?: { gestion?: number; idGrado?: number; idParalelo?: number },
    ) => {
      const base = `/docente/materias/${idMateria}/alertas`;
      const query = new URLSearchParams();
      if (params?.gestion != null) query.set("gestion", String(params.gestion));
      if (params?.idGrado != null) query.set("idGrado", String(params.idGrado));
      if (params?.idParalelo != null) {
        query.set("idParalelo", String(params.idParalelo));
      }
      const qs = query.toString();
      return qs ? `${base}?${qs}` : base;
    },
    tutoresInscripcion: (idInscripcion: number, gestion?: number) => {
      const base = `/docente/inscripciones/${idInscripcion}/tutores`;
      if (gestion == null) return base;
      return `${base}?gestion=${gestion}`;
    },
    notificacionesMias: (gestion?: number) => {
      const base = "/docente/notificaciones/mias";
      if (gestion == null) return base;
      return `${base}?gestion=${gestion}`;
    },
    categorias: (gestion?: number) => {
      const base = "/docente/categorias";
      if (gestion == null) return base;
      return `${base}?gestion=${gestion}`;
    },
    misActividades: (params?: {
      gestion?: number;
      idGrado?: number;
      idParalelo?: number;
      idMateria?: number;
      idTrimestre?: number;
    }) => {
      const base = "/docente/mis-actividades";
      const query = new URLSearchParams();
      if (params?.gestion != null) query.set("gestion", String(params.gestion));
      if (params?.idGrado != null) query.set("idGrado", String(params.idGrado));
      if (params?.idParalelo != null) {
        query.set("idParalelo", String(params.idParalelo));
      }
      if (params?.idMateria != null) {
        query.set("idMateria", String(params.idMateria));
      }
      if (params?.idTrimestre != null) {
        query.set("idTrimestre", String(params.idTrimestre));
      }
      const qs = query.toString();
      return qs ? `${base}?${qs}` : base;
    },
    crearActividad: (gestion?: number) => {
      const base = "/docente/mis-actividades";
      if (gestion == null) return base;
      return `${base}?gestion=${gestion}`;
    },
    actividad: (id: number, gestion?: number) => {
      const base = `/docente/mis-actividades/${id}`;
      if (gestion == null) return base;
      return `${base}?gestion=${gestion}`;
    },
    matrizEvaluaciones: (idActividad: number, gestion?: number) => {
      const base = `/docente/actividades/${idActividad}/evaluaciones`;
      if (gestion == null) return base;
      return `${base}?gestion=${gestion}`;
    },
    evaluaciones: (gestion?: number) => {
      const base = "/docente/evaluaciones";
      if (gestion == null) return base;
      return `${base}?gestion=${gestion}`;
    },
    evaluacionesLote: (gestion?: number) => {
      const base = "/docente/evaluaciones/lote";
      if (gestion == null) return base;
      return `${base}?gestion=${gestion}`;
    },
    evaluacion: (id: number, gestion?: number) => {
      const base = `/docente/evaluaciones/${id}`;
      if (gestion == null) return base;
      return `${base}?gestion=${gestion}`;
    },
    consolidadoNotas: (params: {
      gestion?: number;
      idGrado: number;
      idParalelo: number;
      idMateria: number;
      idTrimestre: number;
    }) => {
      const query = new URLSearchParams();
      if (params.gestion != null) query.set("gestion", String(params.gestion));
      query.set("idGrado", String(params.idGrado));
      query.set("idParalelo", String(params.idParalelo));
      query.set("idMateria", String(params.idMateria));
      query.set("idTrimestre", String(params.idTrimestre));
      return `/docente/consolidado-notas?${query.toString()}`;
    },
    asesoriaPanorama: (
      idGrado: number,
      idParalelo: number,
      gestion?: number,
    ) => {
      const base = `/docente/asesoria/${idGrado}/${idParalelo}/panorama`;
      if (gestion == null) return base;
      return `${base}?gestion=${gestion}`;
    },
    asesoriaRiesgo: (
      idGrado: number,
      idParalelo: number,
      gestion?: number,
    ) => {
      const base = `/docente/asesoria/${idGrado}/${idParalelo}/seguimiento-riesgo`;
      if (gestion == null) return base;
      return `${base}?gestion=${gestion}`;
    },
    asesoriaConsejo: (
      idGrado: number,
      idParalelo: number,
      gestion?: number,
    ) => {
      const base = `/docente/asesoria/${idGrado}/${idParalelo}/consejo`;
      if (gestion == null) return base;
      return `${base}?gestion=${gestion}`;
    },
    consejoMaterias: (gestion?: number) => {
      const base = "/docente/consejo";
      if (gestion == null) return base;
      return `${base}?gestion=${gestion}`;
    },
  },
  consejo: {
    list: "/consejo",
    byId: (id: number) => `/consejo/${id}`,
    generar: "/consejo/generar",
    actualizar: (id: number) => `/consejo/${id}`,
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