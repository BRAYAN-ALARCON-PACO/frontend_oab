import { z } from "zod";

export const crearSupervisaSchema = z.object({
  idUsuarioEstudiante: z.number().int().positive(),
  idUsuarioTutor: z.number().int().positive(),
  parentesco: z.string().trim().min(1, "El parentesco es obligatorio").max(80),
  esPrincipal: z.boolean().optional(),
});

export const actualizarSupervisaSchema = z.object({
  parentesco: z
    .string()
    .trim()
    .min(1, "El parentesco es obligatorio")
    .max(80)
    .optional(),
  esPrincipal: z.boolean().optional(),
});

export type CrearSupervisaFormValues = z.infer<typeof crearSupervisaSchema>;
export type ActualizarSupervisaFormValues = z.infer<
  typeof actualizarSupervisaSchema
>;