import { z } from "zod";

export const alertaEstudianteItemSchema = z.object({
  idAlerta: z.number().int().positive(),
  nivel: z.number().int(),
  fecha: z.string(),
  estado: z.boolean(),
  motivo: z.string(),
  idInscripcion: z.number().int().positive(),
});

export const listaAlertasEstudianteSchema = z.array(alertaEstudianteItemSchema);

export type AlertaEstudianteItem = z.infer<typeof alertaEstudianteItemSchema>;