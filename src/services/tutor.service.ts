import { API_ROUTES } from "@/constants/api";
import {
  horarioTutorSchema,
  resumenDashboardSchema,
  type HorarioTutor,
  type ResumenDashboardTutor,
} from "@/schemas/tutor-dashboard.schema";
import {
  asistenciaTutorSchema,
  type AsistenciaTutor,
  type EstadoAsistenciaTutor,
} from "@/schemas/tutor-asistencia.schema";
import {
  notasTutorSchema,
  type NotasTutor,
} from "@/schemas/tutor-notas.schema";
import {
  citacionesTutorSchema,
  type CitacionesTutor,
} from "@/schemas/tutor-citaciones.schema";
import {
  comunicadosTutorSchema,
  type ComunicadosTutor,
} from "@/schemas/tutor-comunicados.schema";
import {
  listaNotificacionesMiasSchema,
  type NotificacionMia,
  type TipoNotificacionTutor,
} from "@/schemas/tutor-notificaciones.schema";
import {
  observacionesTutorSchema,
  type ObservacionesTutor,
  type TipoObservacionTutor,
} from "@/schemas/tutor-observaciones.schema";
import {
  listaPermisosTutorSchema,
  type PermisoTutorEstudiante,
} from "@/schemas/tutor-permisos.schema";
import {
  panelInicioTutorSchema,
  type PanelInicioTutor,
} from "@/schemas/tutor-panel-inicio.schema";
import {
  estudianteSupervisadoSchema,
  listaEstudiantesSupervisadosSchema,
  type EstudianteSupervisado,
} from "@/schemas/tutor.schema";
import { api } from "./api";

export const tutorService = {
  async misEstudiantes(): Promise<EstudianteSupervisado[]> {
    const { data } = await api.get<unknown>(API_ROUTES.supervisa.misEstudiantes);
    return listaEstudiantesSupervisadosSchema.parse(data);
  },

  async panelInicio(): Promise<PanelInicioTutor> {
    const { data } = await api.get<unknown>(API_ROUTES.supervisa.panelInicio);
    return panelInicioTutorSchema.parse(data);
  },

  async estudiantePorId(idEstudiante: number): Promise<EstudianteSupervisado> {
    const { data } = await api.get<unknown>(
      API_ROUTES.supervisa.estudianteSupervisado(idEstudiante),
    );
    return estudianteSupervisadoSchema.parse(data);
  },

  async resumenEstudiante(
    idEstudiante: number,
  ): Promise<ResumenDashboardTutor> {
    const { data } = await api.get<unknown>(
      API_ROUTES.supervisa.resumenEstudiante(idEstudiante),
    );
    return resumenDashboardSchema.parse(data);
  },

  async horarioEstudiante(idEstudiante: number): Promise<HorarioTutor> {
    const { data } = await api.get<unknown>(
      API_ROUTES.dicta.horarioTutor(idEstudiante),
    );
    return horarioTutorSchema.parse(data);
  },

  async notasEstudiante(
    idEstudiante: number,
    idTrimestre?: number,
  ): Promise<NotasTutor> {
    const { data } = await api.get<unknown>(
      API_ROUTES.evaluacion.notasTutor(idEstudiante, idTrimestre),
    );
    return notasTutorSchema.parse(data);
  },

  async asistenciaEstudiante(
    idEstudiante: number,
    filtros?: { mes?: string; estado?: EstadoAsistenciaTutor },
  ): Promise<AsistenciaTutor> {
    const { data } = await api.get<unknown>(
      API_ROUTES.asistencia.tutorEstudiante(idEstudiante, {
        mes: filtros?.mes,
        estado: filtros?.estado,
      }),
    );
    return asistenciaTutorSchema.parse(data);
  },

  async permisosEstudiante(
    idEstudiante: number,
  ): Promise<PermisoTutorEstudiante[]> {
    const { data } = await api.get<unknown>(
      API_ROUTES.permiso.tutorEstudiante(idEstudiante),
    );
    return listaPermisosTutorSchema.parse(data).items;
  },

  async crearPermiso(payload: {
    motivo: string;
    urlEvidencia: string;
    fechaInicio: string;
    fechaFin: string;
  }) {
    const { data } = await api.post<unknown>(API_ROUTES.permiso.crear, payload);
    return data;
  },

  async cancelarPermiso(idPermiso: number) {
    const { data } = await api.delete<unknown>(
      API_ROUTES.permiso.eliminar(idPermiso),
    );
    return data;
  },

  async observacionesEstudiante(
    idEstudiante: number,
    filtros?: { tipo?: TipoObservacionTutor; idMateria?: number },
  ): Promise<ObservacionesTutor> {
    const { data } = await api.get<unknown>(
      API_ROUTES.observacion.tutorEstudiante(idEstudiante, {
        tipo: filtros?.tipo,
        idMateria: filtros?.idMateria,
      }),
    );
    return observacionesTutorSchema.parse(data);
  },

  async citacionesEstudiante(idEstudiante: number): Promise<CitacionesTutor> {
    const { data } = await api.get<unknown>(
      API_ROUTES.citacion.tutorEstudiante(idEstudiante),
    );
    return citacionesTutorSchema.parse(data);
  },

  async comunicadosEstudiante(
    idEstudiante: number,
    idMateria?: number,
  ): Promise<ComunicadosTutor> {
    const { data } = await api.get<unknown>(
      API_ROUTES.comunicado.tutorEstudiante(idEstudiante, idMateria),
    );
    return comunicadosTutorSchema.parse(data);
  },

  async misNotificaciones(tipo?: TipoNotificacionTutor): Promise<NotificacionMia[]> {
    const { data } = await api.get<unknown>(API_ROUTES.notificacion.mias(tipo));
    return listaNotificacionesMiasSchema.parse(data);
  },
};