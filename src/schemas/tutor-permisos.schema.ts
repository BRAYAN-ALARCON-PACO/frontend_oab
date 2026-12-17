import { z } from "zod";

const vinculacionPermisoSchema = z.enum([
  "ESTUDIANTE",
  "TUTOR_UNICO",
  "PENDIENTE_ASIGNACION",
]);

const estadoPermisoSchema = z.enum(["PENDIENTE", "APROBADO", "RECHAZADO"]);

export const permisoTutorEstudianteSchema = z.object({
  idPermiso: z.number().int().positive(),
  motivo: z.string(),
  urlEvidencia: z.string(),
  fechaInicio: z.string(),
  fechaFin: z.string(),
  estado: estadoPermisoSchema,
  vinculacion: vinculacionPermisoSchema,
  esPropio: z.boolean(),
  fechasAsistencia: z.array(z.string()),
});

export const listaPermisosTutorSchema = z.object({
  items: z.array(permisoTutorEstudianteSchema),
});

export type PermisoTutorEstudiante = z.infer<typeof permisoTutorEstudianteSchema>;