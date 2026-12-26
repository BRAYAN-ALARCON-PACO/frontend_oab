import { z } from "zod";

export const tipoNotificacionSchema = z.enum([
  "SISTEMA",
  "ALERTA",
  "ANUNCIO",
  "CITACION",
  "COMUNICADO",
  "PERMISO",
  "OBSERVACION",
  "ASISTENCIA",
  "CALIFICACION",
  "INFORME",
]);

/** Fecha de la notificación: `YYYY-MM-DD` hoy; también tolera ISO con hora. */
export const fechaNotificacionSchema = z.coerce.string();

export const notificacionMiaSchema = z.object({
  idNotificacion: z.number().int().positive(),
  tipo: tipoNotificacionSchema,
  titulo: z.string(),
  fecha: fechaNotificacionSchema,
  mensaje: z.string(),
  esLeida: z.boolean().optional(),
  idReferencia: z.number().int().nullable().optional(),
  idUsuarioEstudiante: z.number().int().positive().nullable().optional(),
});

export const contadorNotificacionesSchema = z.object({
  noLeidas: z.number().int().nonnegative(),
});

export const listaNotificacionesMiasSchema = z.array(notificacionMiaSchema);

export type TipoNotificacion = z.infer<typeof tipoNotificacionSchema>;
export type NotificacionMia = z.infer<typeof notificacionMiaSchema>;