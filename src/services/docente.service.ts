import { API_ROUTES } from "@/constants/api";
import { api } from "@/services/api";
import {
  citacionDocenteSchema,
  comunicadoDocenteSchema,
  consejoDocenteSchema,
  observacionDocenteSchema,
} from "@/schemas/docente-feed.schema";
import {
  docenteAlertasMateriaSchema,
  docenteAsistenciaParaleloSchema,
  docenteBoletinMateriaSchema,
  docenteContextoSchema,
  docenteEstudiantesCursoSchema,
  docenteEstudiantesMateriaSchema,
  docenteHorarioSchema,
  docenteInicioSchema,
  docenteLibretaTrimestreSchema,
  type DocenteContexto,
} from "@/schemas/docente-panel.schema";

export async function fetchDocenteContexto(gestion?: number) {
  const { data } = await api.get<unknown>(
    API_ROUTES.docente.miContexto(gestion),
  );
  return docenteContextoSchema.parse(data) satisfies DocenteContexto;
}

export async function fetchDocenteInicio(gestion?: number) {
  const { data } = await api.get<unknown>(API_ROUTES.docente.miInicio(gestion));
  return docenteInicioSchema.parse(data);
}

export async function fetchDocenteHorario(gestion?: number) {
  const { data } = await api.get<unknown>(
    API_ROUTES.docente.miHorario(gestion),
  );
  return docenteHorarioSchema.parse(data);
}

export async function fetchEstudiantesCurso(
  idGrado: number,
  idParalelo: number,
  gestion?: number,
) {
  const { data } = await api.get<unknown>(
    API_ROUTES.docente.estudiantesCurso(idGrado, idParalelo, gestion),
  );
  return docenteEstudiantesCursoSchema.parse(data);
}

export async function fetchAsistenciaParaleloFecha(
  idGrado: number,
  idParalelo: number,
  fecha: string,
  gestion?: number,
  idMateria?: number,
) {
  const { data } = await api.get<unknown>(
    API_ROUTES.docente.asistenciaParaleloFecha(
      idGrado,
      idParalelo,
      fecha,
      gestion,
      idMateria,
    ),
  );
  return docenteAsistenciaParaleloSchema.parse(data);
}

export async function fetchLibretaTrimestre(
  idGrado: number,
  idParalelo: number,
  idMateria: number,
  idTrimestre: number,
  gestion?: number,
) {
  const { data } = await api.get<unknown>(
    API_ROUTES.docente.libretaTrimestre(
      idGrado,
      idParalelo,
      idMateria,
      idTrimestre,
      gestion,
    ),
  );
  return docenteLibretaTrimestreSchema.parse(data);
}

export async function fetchBoletinMateria(
  idGrado: number,
  idParalelo: number,
  idMateria: number,
  gestion?: number,
) {
  const { data } = await api.get<unknown>(
    API_ROUTES.docente.boletinMateria(idGrado, idParalelo, idMateria, gestion),
  );
  return docenteBoletinMateriaSchema.parse(data);
}

export async function fetchPermisosCurso(
  idGrado: number,
  idParalelo: number,
  params?: {
    gestion?: number;
    fecha?: string;
    desde?: string;
    hasta?: string;
    alcance?: "todos" | "vigentes";
  },
) {
  const { data } = await api.get<unknown>(
    API_ROUTES.docente.permisosCurso(idGrado, idParalelo, params),
  );
  return data;
}

export async function fetchEstudiantesMateriaDocente(
  idMateria: number,
  params?: { gestion?: number; idGrado?: number; idParalelo?: number },
) {
  const { data } = await api.get<unknown>(
    API_ROUTES.docente.estudiantesMateria(idMateria, params),
  );
  return docenteEstudiantesMateriaSchema.parse(data);
}

export async function fetchAlertasMateriaDocente(
  idMateria: number,
  params?: { gestion?: number; idGrado?: number; idParalelo?: number },
) {
  const { data } = await api.get<unknown>(
    API_ROUTES.docente.alertasMateria(idMateria, params),
  );
  return docenteAlertasMateriaSchema.parse(data);
}

export async function fetchMisActividades(params?: {
  gestion?: number;
  idGrado?: number;
  idParalelo?: number;
  idMateria?: number;
  idTrimestre?: number;
}) {
  const { data } = await api.get<unknown>(
    API_ROUTES.docente.misActividades(params),
  );
  return data;
}

export async function fetchConsolidadoNotas(params: {
  gestion?: number;
  idGrado: number;
  idParalelo: number;
  idMateria: number;
  idTrimestre: number;
}) {
  const { data } = await api.get<unknown>(
    API_ROUTES.docente.consolidadoNotas(params),
  );
  return data;
}

export async function fetchAsesoriaPanorama(
  idGrado: number,
  idParalelo: number,
  gestion?: number,
) {
  const { data } = await api.get<unknown>(
    API_ROUTES.docente.asesoriaPanorama(idGrado, idParalelo, gestion),
  );
  return data;
}

export async function fetchAsesoriaRiesgo(
  idGrado: number,
  idParalelo: number,
  gestion?: number,
) {
  const { data } = await api.get<unknown>(
    API_ROUTES.docente.asesoriaRiesgo(idGrado, idParalelo, gestion),
  );
  return data;
}

export async function fetchDocenteConsejo(gestion?: number) {
  const { data } = await api.get<unknown>(
    API_ROUTES.docente.consejoMaterias(gestion),
  );
  return consejoDocenteSchema.parse(data);
}

export async function fetchCategoriasDocente(gestion?: number) {
  const { data } = await api.get<unknown>(
    API_ROUTES.docente.categorias(gestion),
  );
  return data as {
    idCategoria: number;
    nombre: string;
    puntajeMax: number;
  }[];
}

export type CrearActividadPayload = {
  descripcion: string;
  prioridad: "ALTA" | "MEDIA" | "BAJA";
  puntajeMax: number;
  pesoPorcentaje: number;
  fecha: string;
  idMateria: number;
  idUsuarioDocente: number;
  idTrimestre: number;
  idCategoria: number;
  idGrado: number;
  idParalelo: number;
};

export async function createActividadDocente(
  payload: CrearActividadPayload,
  gestion?: number,
) {
  const { data } = await api.post<unknown>(
    API_ROUTES.docente.crearActividad(gestion),
    payload,
  );
  return data;
}

export async function updateActividadDocente(
  id: number,
  payload: Partial<CrearActividadPayload>,
  gestion?: number,
) {
  const { data } = await api.patch<unknown>(
    API_ROUTES.docente.actividad(id, gestion),
    payload,
  );
  return data;
}

export async function deleteActividadDocente(id: number, gestion?: number) {
  await api.delete(API_ROUTES.docente.actividad(id, gestion));
}

export async function fetchMatrizEvaluaciones(
  idActividad: number,
  gestion?: number,
) {
  const { data } = await api.get<unknown>(
    API_ROUTES.docente.matrizEvaluaciones(idActividad, gestion),
  );
  return data as {
    actividad: { idActividad: number; descripcion: string; puntajeMax: number };
    filas: {
      idInscripcion: number;
      nombre: string;
      idEvaluacion: number | null;
      nota: number | null;
    }[];
  };
}

export async function saveEvaluacionesLote(
  payload: {
    idActividad: number;
    items: { idInscripcion: number; nota: number }[];
  },
  gestion?: number,
) {
  const { data } = await api.post<unknown>(
    API_ROUTES.docente.evaluacionesLote(gestion),
    payload,
  );
  return data;
}

export type EstadoAsistenciaDocente =
  | "PRESENTE"
  | "ATRASO"
  | "FALTA"
  | "PERMISO";

export async function crearAsistenciaDocente(payload: {
  fecha: string;
  estado: EstadoAsistenciaDocente;
  idUsuarioEstudiante: number;
  idPermiso?: number;
}) {
  const { data } = await api.post<unknown>("/asistencia", payload);
  return data as { idAsistencia: number; estado: EstadoAsistenciaDocente };
}

export async function patchAsistenciaDocente(
  idAsistencia: number,
  payload: { estado?: EstadoAsistenciaDocente; fecha?: string },
) {
  const { data } = await api.patch<unknown>(`/asistencia/${idAsistencia}`, payload);
  return data;
}

export async function fetchObservacionesDocente(idUsuarioDocente: number) {
  const { data } = await api.get<unknown>(
    `/observacion/docente/${idUsuarioDocente}`,
  );
  const lista = Array.isArray(data) ? data : [];
  return lista.map((item) => observacionDocenteSchema.parse(item));
}

export async function crearObservacionDocente(payload: {
  descripcion: string;
  motivo: string;
  tipo: string;
  fecha: string;
  idUsuarioEstudiante: number;
  idMateria: number;
}) {
  const { data } = await api.post<unknown>("/observacion", payload);
  return data;
}

export async function fetchCitacionesDocente(idUsuarioDocente: number) {
  const { data } = await api.get<unknown>(
    `/citacion/docente/${idUsuarioDocente}`,
  );
  const lista = Array.isArray(data) ? data : [];
  return lista.map((item) => citacionDocenteSchema.parse(item));
}

export async function fetchComunicadosDocente(idUsuarioDocente: number) {
  const { data } = await api.get<unknown>(
    API_ROUTES.comunicado.docente(idUsuarioDocente),
  );
  const lista = Array.isArray(data) ? data : [];
  return lista.map((item) => comunicadoDocenteSchema.parse(item));
}

export async function crearCitacionDocente(payload: {
  objetivo: string;
  motivo: string;
  fechaEmision: string;
  fechaCita: string;
  idInscripcion: number;
}) {
  const { data } = await api.post<unknown>("/citacion", payload);
  return data;
}

export async function crearComunicadoDocente(payload: {
  titulo: string;
  fechaEvento: string;
  horaEvento: string;
  descripcion: string;
  idMateria: number;
  idGrado: number;
  idParalelo: number;
}) {
  const { data } = await api.post<unknown>("/comunicado", payload);
  return data;
}

export async function crearAlertaDocente(payload: {
  nivel: number;
  fecha: string;
  motivo: string;
  idInscripcion: number;
}) {
  const { data } = await api.post<unknown>("/alerta", payload);
  return data;
}