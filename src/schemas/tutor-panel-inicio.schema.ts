import { z } from "zod";

import { resumenAsistenciaSchema } from "@/schemas/tutor-asistencia.schema";
import { estudianteSupervisadoSchema } from "@/schemas/tutor.schema";

const trimestreVigenteSchema = z.object({
  idTrimestre: z.number().int().positive(),
  numero: z.number().int().positive(),
  fechaIni: z.string(),
  fechaFin: z.string(),
  estado: z.boolean(),
});

export const resumenObservacionesHijoSchema = z.object({
  total: z.number().int().nonnegative(),
  felicitaciones: z.number().int().nonnegative(),
  leves: z.number().int().nonnegative(),
  graves: z.number().int().nonnegative(),
});

export const estadisticaHijoPanelSchema = estudianteSupervisadoSchema.extend({
  promedioGeneral: z.number().nullable(),
  resumenAsistencia: resumenAsistenciaSchema,
  observaciones: resumenObservacionesHijoSchema,
  comunicados: z.number().int().nonnegative(),
  citacionesPendientes: z.number().int().nonnegative(),
  alertasActivas: z.number().int().nonnegative(),
});

export const panelInicioTutorSchema = z.object({
  trimestreVigente: trimestreVigenteSchema.nullable(),
  hijos: z.array(estadisticaHijoPanelSchema),
});

export type PanelInicioTutor = z.infer<typeof panelInicioTutorSchema>;
export type EstadisticaHijoPanel = z.infer<typeof estadisticaHijoPanelSchema>;