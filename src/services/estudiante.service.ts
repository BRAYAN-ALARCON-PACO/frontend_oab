import { API_ROUTES } from "@/constants/api";
import {
  listaAlertasEstudianteSchema,
  type AlertaEstudianteItem,
} from "@/schemas/estudiante-alertas.schema";
import {
  asistenciaTutorSchema,
  type AsistenciaTutor,
  type EstadoAsistenciaTutor,
} from "@/schemas/tutor-asistencia.schema";
import {
  citacionesTutorSchema,
  type CitacionesTutor,
} from "@/schemas/tutor-citaciones.schema";
import {
  comunicadosTutorSchema,
  type ComunicadosTutor,
} from "@/schemas/tutor-comunicados.schema";
import {
  horarioTutorSchema,
  resumenDashboardSchema,
  type HorarioTutor,
  type ResumenDashboardTutor,
} from "@/schemas/tutor-dashboard.schema";
import {
  notasTutorSchema,
  type NotasTutor,
} from "@/schemas/tutor-notas.schema";
import {
  observacionesTutorSchema,
  type ObservacionesTutor,
  type TipoObservacionTutor,
} from "@/schemas/tutor-observaciones.schema";
import { api } from "./api";

export const estudianteService = {
  async miResumen(): Promise<ResumenDashboardTutor> {
    const { data } = await api.get<unknown>(API_ROUTES.estudiante.miResumen);
    return resumenDashboardSchema.parse(data);
  },

  async misNotas(idTrimestre?: number): Promise<NotasTutor> {
    const { data } = await api.get<unknown>(
      API_ROUTES.estudiante.misNotas(idTrimestre),
    );
    return notasTutorSchema.parse(data);
  },

  async miHorario(): Promise<HorarioTutor> {
    const { data } = await api.get<unknown>(API_ROUTES.estudiante.miHorario);
    return horarioTutorSchema.parse(data);
  },

  async miAsistencia(filtros?: {
    mes?: string;
    estado?: EstadoAsistenciaTutor;
  }): Promise<AsistenciaTutor> {
    const { data } = await api.get<unknown>(
      API_ROUTES.estudiante.miAsistencia({
        mes: filtros?.mes,
        estado: filtros?.estado,
      }),
    );
    return asistenciaTutorSchema.parse(data);
  },

  async misObservaciones(filtros?: {
    tipo?: TipoObservacionTutor;
    idMateria?: number;
  }): Promise<ObservacionesTutor> {
    const { data } = await api.get<unknown>(
      API_ROUTES.estudiante.misObservaciones({
        tipo: filtros?.tipo,
        idMateria: filtros?.idMateria,
      }),
    );
    return observacionesTutorSchema.parse(data);
  },

  async misCitaciones(estado?: string): Promise<CitacionesTutor> {
    const { data } = await api.get<unknown>(
      API_ROUTES.estudiante.misCitaciones(estado),
    );
    return citacionesTutorSchema.parse(data);
  },

  async misComunicados(idMateria?: number): Promise<ComunicadosTutor> {
    const { data } = await api.get<unknown>(
      API_ROUTES.estudiante.misComunicados(idMateria),
    );
    return comunicadosTutorSchema.parse(data);
  },

  async misAlertas(): Promise<AlertaEstudianteItem[]> {
    const { data } = await api.get<unknown>(API_ROUTES.estudiante.misAlertas);
    return listaAlertasEstudianteSchema.parse(data);
  },
};