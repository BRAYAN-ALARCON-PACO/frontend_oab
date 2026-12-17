import { z } from "zod";

const ESTADOS_ASISTENCIA = ["PRESENTE", "ATRASO", "FALTA", "PERMISO"] as const;

const ALIAS_ESTADO_ASISTENCIA: Record<string, (typeof ESTADOS_ASISTENCIA)[number]> =
  {
    AUSENTE: "FALTA",
    TARDE: "ATRASO",
    TARDANZA: "ATRASO",
    ATRASADO: "ATRASO",
    JUSTIFICADO: "PERMISO",
    JUSTIFICADA: "PERMISO",
  };

function normalizarEstadoAsistencia(val: unknown): unknown {
  if (typeof val !== "string") return val;
  const u = val.trim().toUpperCase();
  if ((ESTADOS_ASISTENCIA as readonly string[]).includes(u)) return u;
  return ALIAS_ESTADO_ASISTENCIA[u] ?? val;
}

const estadoAsistenciaSchema = z.preprocess(
  normalizarEstadoAsistencia,
  z.enum(ESTADOS_ASISTENCIA),
);

const estadoPermisoSchema = z.preprocess(
  (val) => (typeof val === "string" ? val.trim().toUpperCase() : val),
  z.enum(["PENDIENTE", "APROBADO", "RECHAZADO"]),
);

const fechaDiaSchema = z.preprocess((val) => {
  if (typeof val === "string") return val.slice(0, 10);
  if (val instanceof Date) return val.toISOString().slice(0, 10);
  return val;
}, z.string().regex(/^\d{4}-\d{2}-\d{2}$/));

export const resumenAsistenciaSchema = z.object({
  presentes: z.number().int().nonnegative(),
  atrasos: z.number().int().nonnegative(),
  faltas: z.number().int().nonnegative(),
  permisos: z.number().int().nonnegative(),
  total: z.number().int().nonnegative(),
  porcentajeAsistencia: z.number(),
});

export const permisoResumenAsistenciaSchema = z.object({
  idPermiso: z.number().int().positive(),
  motivo: z.string(),
  fechaInicio: fechaDiaSchema,
  fechaFin: fechaDiaSchema,
  estado: estadoPermisoSchema,
  urlEvidencia: z.string(),
});

export const itemAsistenciaTutorSchema = z.object({
  idAsistencia: z.number().int().positive(),
  fecha: fechaDiaSchema,
  estado: estadoAsistenciaSchema,
  permiso: permisoResumenAsistenciaSchema.nullable(),
});

export const trimestreAsistenciaTutorSchema = z.object({
  idTrimestre: z.number().int().positive(),
  numero: z.number().int().positive(),
  fechaIni: fechaDiaSchema,
  fechaFin: fechaDiaSchema,
});

export const periodoGestionAsistenciaSchema = z.object({
  fechaIni: fechaDiaSchema,
  fechaFin: fechaDiaSchema,
});

export const asistenciaTutorSchema = z.object({
  resumen: resumenAsistenciaSchema,
  items: z.array(itemAsistenciaTutorSchema),
  itemsGestion: z.array(itemAsistenciaTutorSchema).optional().default([]),
  trimestres: z.array(trimestreAsistenciaTutorSchema).optional().default([]),
  periodoGestion: periodoGestionAsistenciaSchema.nullable().optional().default(null),
});

export type ItemAsistenciaTutor = z.infer<typeof itemAsistenciaTutorSchema>;
export type AsistenciaTutor = z.infer<typeof asistenciaTutorSchema>;
export type EstadoAsistenciaTutor = z.infer<typeof estadoAsistenciaSchema>;
export type TrimestreAsistenciaTutor = z.infer<
  typeof trimestreAsistenciaTutorSchema
>;
export type PeriodoGestionAsistencia = z.infer<
  typeof periodoGestionAsistenciaSchema
>;