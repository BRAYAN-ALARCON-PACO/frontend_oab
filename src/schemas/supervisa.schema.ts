import { z } from "zod";

const usuarioSupervisaSchema = z
  .object({
    idUsuario: z.number(),
    nombre: z.string(),
    paterno: z.string(),
    materno: z.string().nullable().optional(),
    username: z.string(),
    ci: z.string().optional(),
  })
  .passthrough();

export const supervisaItemSchema = z.object({
  idUsuarioEstudiante: z.number(),
  idUsuarioTutor: z.number(),
  parentesco: z.string(),
  esPrincipal: z.boolean(),
  estudiante: z
    .object({
      usuario: usuarioSupervisaSchema,
    })
    .passthrough()
    .optional(),
  tutor: z
    .object({
      usuario: usuarioSupervisaSchema,
    })
    .passthrough()
    .optional(),
});

export const supervisaListSchema = z.array(supervisaItemSchema);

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