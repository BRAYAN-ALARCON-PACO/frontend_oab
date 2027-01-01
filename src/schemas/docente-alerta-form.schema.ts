import { z } from "zod";

import { mensajes, zCadenaRequerida } from "@/lib/mensajes-validacion";

export const crearAlertaDocenteFormSchema = z.object({
  idInscripcion: z.number().int().positive(mensajes.seleccion),
  motivo: zCadenaRequerida(),
  nivel: z.number().int().min(1).max(4),
  fecha: zCadenaRequerida(mensajes.fecha),
});

export type CrearAlertaDocenteFormValues = z.infer<
  typeof crearAlertaDocenteFormSchema
>;