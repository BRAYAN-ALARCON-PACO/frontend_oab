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
]);

export const notificacionMiaSchema = z.object({
  idNotificacion: z.number().int().positive(),
  tipo: tipoNotificacionSchema,
  titulo: z.string(),
  fecha: z.string(),
  mensaje: z.string(),
});

export const listaNotificacionesMiasSchema = z.array(notificacionMiaSchema);

export type TipoNotificacionTutor = z.infer<typeof tipoNotificacionSchema>;
export type NotificacionMia = z.infer<typeof notificacionMiaSchema>;