import { z } from "zod";

import {
  CI_VALIDO,
  PASSWORD_FUERTE,
  RUDE_VALIDO,
  TELEFONO_VALIDO,
  USERNAME_VALIDO,
} from "@/constants/auth";
import { ROLES } from "@/constants/roles";

const trimString = (msg: string) =>
  z.string().trim().min(1, msg).max(100, "Máximo 100 caracteres");

const maternoOpcional = z
  .string()
  .trim()
  .max(100, "Máximo 100 caracteres")
  .optional()
  .or(z.literal(""));

const baseUsuarioCampos = {
  nombre: trimString("El nombre es obligatorio"),
  paterno: trimString("El apellido paterno es obligatorio"),
  materno: maternoOpcional,
  username: z
    .string()
    .trim()
    .regex(
      USERNAME_VALIDO,
      "Entre 4 y 50 caracteres: letras, números, punto o guion bajo",
    ),
  ci: z
    .string()
    .trim()
    .regex(CI_VALIDO, "El CI no tiene un formato válido"),
};

const passwordNueva = z
  .string()
  .min(8, "La contraseña debe tener al menos 8 caracteres")
  .max(72, "La contraseña no puede superar 72 caracteres")
  .regex(
    PASSWORD_FUERTE,
    "Debe contener mayúscula, minúscula, número y símbolo (@$!%*?&)",
  );

export const registroAdministradorSchema = z.object({
  ...baseUsuarioCampos,
  password: passwordNueva,
  confirmPassword: z.string(),
  cargo: z.string().trim().min(1, "El cargo es obligatorio").max(150),
  descripcion: z
    .string()
    .trim()
    .max(500, "Máximo 500 caracteres")
    .optional()
    .or(z.literal("")),
});

export const registroDocenteSchema = z.object({
  ...baseUsuarioCampos,
  password: passwordNueva,
  confirmPassword: z.string(),
  titulo: z.string().trim().min(1, "El título es obligatorio").max(150),
  especialidad: z
    .string()
    .trim()
    .min(1, "La especialidad es obligatoria")
    .max(150),
});

export const registroEstudianteSchema = z.object({
  ...baseUsuarioCampos,
  password: passwordNueva,
  confirmPassword: z.string(),
  fecNaci: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Formato YYYY-MM-DD"),
  direccion: z.string().trim().min(1, "La dirección es obligatoria").max(255),
  rude: z.string().trim().regex(RUDE_VALIDO, "Entre 6 y 20 dígitos"),
});

export const registroTutorSchema = z.object({
  ...baseUsuarioCampos,
  password: passwordNueva,
  confirmPassword: z.string(),
  telefono: z
    .string()
    .trim()
    .regex(TELEFONO_VALIDO, "Teléfono no válido"),
  direccion: z.string().trim().min(1, "La dirección es obligatoria").max(255),
  contactoAdicional: z
    .string()
    .trim()
    .max(255)
    .optional()
    .or(z.literal("")),
});

function conConfirmacion<T extends z.ZodObject<z.ZodRawShape>>(schema: T) {
  return schema.refine(
    (data) =>
      (data as { password?: string; confirmPassword?: string }).password ===
      (data as { password?: string; confirmPassword?: string }).confirmPassword,
    {
      message: "Las contraseñas no coinciden",
      path: ["confirmPassword"],
    },
  );
}

export const registroSchemas = {
  [ROLES.ADMINISTRADOR]: conConfirmacion(registroAdministradorSchema),
  [ROLES.DOCENTE]: conConfirmacion(registroDocenteSchema),
  [ROLES.ESTUDIANTE]: conConfirmacion(registroEstudianteSchema),
  [ROLES.TUTOR]: conConfirmacion(registroTutorSchema),
};

export const edicionAdministradorSchema = z.object({
  ...baseUsuarioCampos,
  cargo: z.string().trim().min(1, "El cargo es obligatorio").max(150),
  descripcion: z
    .string()
    .trim()
    .max(500)
    .optional()
    .or(z.literal("")),
});

export const edicionDocenteSchema = z.object({
  ...baseUsuarioCampos,
  titulo: z.string().trim().min(1, "El título es obligatorio").max(150),
  especialidad: z
    .string()
    .trim()
    .min(1, "La especialidad es obligatoria")
    .max(150),
});

export const edicionEstudianteSchema = z.object({
  ...baseUsuarioCampos,
  fecNaci: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Formato YYYY-MM-DD"),
  direccion: z.string().trim().min(1, "La dirección es obligatoria").max(255),
  rude: z.string().trim().regex(RUDE_VALIDO, "Entre 6 y 20 dígitos"),
});

export const edicionTutorSchema = z.object({
  ...baseUsuarioCampos,
  telefono: z.string().trim().regex(TELEFONO_VALIDO, "Teléfono no válido"),
  direccion: z.string().trim().min(1, "La dirección es obligatoria").max(255),
  contactoAdicional: z
    .string()
    .trim()
    .max(255)
    .optional()
    .or(z.literal("")),
});

export const edicionSchemas = {
  [ROLES.ADMINISTRADOR]: edicionAdministradorSchema,
  [ROLES.DOCENTE]: edicionDocenteSchema,
  [ROLES.ESTUDIANTE]: edicionEstudianteSchema,
  [ROLES.TUTOR]: edicionTutorSchema,
};

export type RegistroFormValues =
  | z.infer<typeof registroAdministradorSchema>
  | z.infer<typeof registroDocenteSchema>
  | z.infer<typeof registroEstudianteSchema>
  | z.infer<typeof registroTutorSchema>;

export type EdicionFormValues =
  | z.infer<typeof edicionAdministradorSchema>
  | z.infer<typeof edicionDocenteSchema>
  | z.infer<typeof edicionEstudianteSchema>
  | z.infer<typeof edicionTutorSchema>;