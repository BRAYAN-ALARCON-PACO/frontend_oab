import { z } from "zod";

const trimestreSchema = z.object({
  idTrimestre: z.number(),
  numero: z.number(),
  fechaIni: z.string(),
  fechaFin: z.string(),
});

const ultimoTrimestreSchema = z.object({
  numero: z.number(),
  fechaIni: z.string(),
  fechaFin: z.string(),
});

export const periodoActualSchema = z.object({
  gestion: z.number(),
  trimestre: trimestreSchema.nullable(),
  enFechas: z.boolean(),
  ultimoTrimestre: ultimoTrimestreSchema.nullable(),
});

export type PeriodoActual = z.infer<typeof periodoActualSchema>;