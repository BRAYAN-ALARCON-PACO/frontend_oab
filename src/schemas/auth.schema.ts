import { z } from "zod";
import { PASSWORD_FUERTE } from "@/constants/auth";

export const loginSchema = z.object({
  username: z.string().trim().min(1, "El username es obligatorio"),
  password: z.string().min(1, "La contraseña es obligatoria"),
});

export const cambiarPasswordSchema = z
  .object({
    passwordActual: z.string().min(1, "La contraseña actual es obligatoria"),
    passwordNueva: z
      .string()
      .min(8, "La contraseña debe tener al menos 8 caracteres")
      .max(72, "La contraseña no puede superar 72 caracteres")
      .regex(
        PASSWORD_FUERTE,
        "La contraseña debe contener mayúscula, minúscula, número y símbolo (@$!%*?&)",
      ),
    confirmarPassword: z.string().min(1, "Confirme la nueva contraseña"),
  })
  .refine((data) => data.passwordNueva === data.confirmarPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmarPassword"],
  });

export type LoginFormValues = z.infer<typeof loginSchema>;
export type CambiarPasswordFormValues = z.infer<typeof cambiarPasswordSchema>;
