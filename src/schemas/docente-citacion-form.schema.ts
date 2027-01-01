import { z } from "zod";

import { mensajes, zCadenaRequerida } from "@/lib/mensajes-validacion";

export const crearCitacionDocenteFormSchema = z.object({
  idInscripcion: z.number().int().positive(mensajes.seleccion),
  objetivo: zCadenaRequerida(),
  motivo: zCadenaRequerida(),
  fechaEmision: zCadenaRequerida(mensajes.fecha),
  fechaCita: zCadenaRequerida(mensajes.fecha),
});

export type CrearCitacionDocenteFormValues = z.infer<
  typeof crearCitacionDocenteFormSchema
>;