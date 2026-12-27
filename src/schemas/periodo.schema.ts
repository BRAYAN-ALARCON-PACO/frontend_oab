import { z } from "zod";

export const periodoActualSchema = z.object({
  gestion: z.number(),
  trimestre: z
    .object({
      idTrimestre: z.number(),
      numero: z.number(),
      fechaIni: z.string(),
      fechaFin: z.string(),
    })
    .nullable(),
});

export type PeriodoActual = z.infer<typeof periodoActualSchema>;