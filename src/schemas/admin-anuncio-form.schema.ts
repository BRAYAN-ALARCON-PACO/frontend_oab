import { z } from "zod";

import { mensajes, zCadenaRequerida } from "@/lib/mensajes-validacion";

export const crearAnuncioFormSchema = z.object({
  titulo: zCadenaRequerida(),
  descripcion: zCadenaRequerida(),
  fecha: zCadenaRequerida(mensajes.fecha),
  hora: zCadenaRequerida(),
  idsNivel: z.array(z.number().int().positive()).min(1, mensajes.seleccion),
  urlImagen: z.string().nullable().optional(),
});

export type CrearAnuncioFormValues = z.infer<typeof crearAnuncioFormSchema>;