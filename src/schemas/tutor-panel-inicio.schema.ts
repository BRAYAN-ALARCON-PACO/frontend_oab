import { z } from "zod";

import { resumenAsistenciaSchema } from "@/schemas/tutor-asistencia.schema";
import { estudianteSupervisadoSchema } from "@/schemas/tutor.schema";

const docenteNombreSchema = z.object({
  nombre: z.string(),
  paterno: z.string(),
  materno: z.string(),
});

const trimestreVigenteSchema = z.object({
  idTrimestre: z.number().int().positive(),
  numero: z.number().int().positive(),
  fechaIni: z.string(),
  fechaFin: z.string(),
  estado: z.boolean(),
});

export const rendimientoTrimestreHijoSchema = z.object({
  idTrimestre: z.number().int().positive(),
  numero: z.number().int().positive(),
  estado: z.boolean(),
  promedioGeneral: z.number().nullable(),
  materiasEvaluadas: z.number().int().nonnegative(),
});

export const rendimientoMesHijoSchema = z.object({
  mes: z.string().regex(/^\d{4}-\d{2}$/),
  promedioGeneral: z.number().nullable(),
  evaluaciones: z.number().int().nonnegative(),
});

export const asistenciaTrimestreHijoSchema = resumenAsistenciaSchema.extend({
  idTrimestre: z.number().int().positive(),
  numero: z.number().int().positive(),
  estado: z.boolean(),
});

export const resumenObservacionesHijoSchema = z.object({
  total: z.number().int().nonnegative(),
  felicitaciones: z.number().int().nonnegative(),
  leves: z.number().int().nonnegative(),
  graves: z.number().int().nonnegative(),
});

export const estadisticaHijoPanelSchema = estudianteSupervisadoSchema.extend({
  docenteAsesor: docenteNombreSchema.nullable(),
  promedioGeneral: z.number().nullable(),
  promedioGestionAcumulado: z.number().nullable().optional().default(null),
  rendimientoPorTrimestre: z
    .array(rendimientoTrimestreHijoSchema)
    .optional()
    .default([]),
  rendimientoPorMes: z
    .array(rendimientoMesHijoSchema)
    .optional()
    .default([]),
  resumenAsistencia: resumenAsistenciaSchema,
  asistenciaPorTrimestre: z
    .array(asistenciaTrimestreHijoSchema)
    .optional()
    .default([]),
  observaciones: resumenObservacionesHijoSchema,
  comunicados: z.number().int().nonnegative(),
  citacionesPendientes: z.number().int().nonnegative(),
  alertasActivas: z.number().int().nonnegative(),
});

const trimestreGestionSchema = z.object({
  idTrimestre: z.number().int().positive(),
  numero: z.number().int().positive(),
  fechaIni: z.string(),
  fechaFin: z.string(),
  estado: z.boolean(),
});

export const panelInicioTutorSchema = z.object({
  gestionActual: z.number().int().positive(),
  trimestreVigente: trimestreGestionSchema.nullable(),
  trimestresGestion: z.array(trimestreGestionSchema).optional().default([]),
  hijos: z.array(estadisticaHijoPanelSchema),
});

export type PanelInicioTutor = z.infer<typeof panelInicioTutorSchema>;
export type EstadisticaHijoPanel = z.infer<typeof estadisticaHijoPanelSchema>;