import { API_ROUTES } from "@/constants/api";
import { api } from "@/services/api";
import {
  adminOrientacionCitacionesSchema,
  adminOrientacionPanelSchema,
} from "@/schemas/admin-orientacion.schema";
import {
  adminContextoSchema,
  adminInicioSchema,
  adminLogSchema,
} from "@/schemas/admin-panel.schema";

export async function fetchAdminContexto(gestion?: number) {
  const { data } = await api.get<unknown>(API_ROUTES.admin.miContexto(gestion));
  return adminContextoSchema.parse(data);
}

export async function fetchAdminInicio() {
  const { data } = await api.get<unknown>(API_ROUTES.admin.miInicio);
  return adminInicioSchema.parse(data);
}

export async function fetchLogActividad(limit = 25, offset = 0) {
  const { data } = await api.get<unknown>(
    API_ROUTES.admin.logActividad({ limit, offset }),
  );
  return adminLogSchema.parse(data);
}

export async function cerrarTrimestre(
  idTrimestre: number,
  body: { forzar?: boolean; observacion?: string },
) {
  const { data } = await api.post<unknown>(
    API_ROUTES.admin.cerrarTrimestre(idTrimestre),
    body,
  );
  return data;
}

export async function reabrirTrimestre(idTrimestre: number, motivo: string) {
  const { data } = await api.post<unknown>(
    API_ROUTES.admin.reabrirTrimestre(idTrimestre),
    { motivo },
  );
  return data;
}

export type AdminAsistenciaParalelo = {
  fecha: string;
  gestionConsultada: number;
  idGrado: number;
  idParalelo: number;
  estudiantes: Array<{
    idInscripcion: number;
    idUsuarioEstudiante: number;
    nombre: string;
    rude: string;
    registro: { idAsistencia: number; estado: string } | null;
  }>;
};

export async function fetchAdminAsistenciaParalelo(
  idGrado: number,
  idParalelo: number,
  fecha: string,
  gestion?: number,
) {
  const { data } = await api.get<AdminAsistenciaParalelo>(
    API_ROUTES.admin.asistenciaParalelo(idGrado, idParalelo, fecha, gestion),
  );
  return data;
}

export async function crearAsistenciaAdmin(body: {
  fecha: string;
  estado: string;
  idUsuarioEstudiante: number;
  idMateria?: null;
}) {
  const { data } = await api.post<{ idAsistencia: number; estado: string }>(
    API_ROUTES.admin.asistenciaCrear,
    { ...body, idMateria: null },
  );
  return data;
}

export async function patchAsistenciaAdmin(
  idAsistencia: number,
  body: { estado: string },
) {
  const { data } = await api.patch<{ idAsistencia: number; estado: string }>(
    API_ROUTES.admin.asistenciaActualizar(idAsistencia),
    body,
  );
  return data;
}

export async function fetchRendimientoSerie(params: {
  idGrado: number;
  idParalelo: number;
  gestion?: number;
}) {
  const { data } = await api.get<{
    gestion: number;
    idGrado: number;
    idParalelo: number;
    puntos: { trimestre: number; promedio: number | null }[];
  }>(API_ROUTES.admin.reportes.rendimientoSerie(params));
  return data;
}

export async function fetchAdminOrientacionPanel(gestion?: number) {
  const { data } = await api.get<unknown>(
    API_ROUTES.admin.orientacion.panelSexto(gestion),
  );
  return adminOrientacionPanelSchema.parse(data);
}

export async function fetchAdminOrientacionCitaciones(gestion?: number) {
  const { data } = await api.get<unknown>(
    API_ROUTES.admin.orientacion.citaciones(gestion),
  );
  return adminOrientacionCitacionesSchema.parse(data);
}

export async function crearCitacionOrientacionAdmin(body: {
  objetivo: string;
  motivo: string;
  fechaEmision: string;
  fechaCita: string;
  idInscripcion: number;
}) {
  const { data } = await api.post<unknown>(
    API_ROUTES.admin.orientacion.crearCitacion,
    body,
  );
  return data;
}

export async function cerrarAnual(
  gestion: number,
  dryRun: boolean,
  alcance?: { idGrado?: number; idParalelo?: number },
) {
  const { data } = await api.post<unknown>(
    API_ROUTES.admin.cerrarAnual(dryRun),
    { gestion, ...alcance },
  );
  return data;
}