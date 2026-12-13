"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";

import { PasswordField } from "@/components/auth/PasswordField";
import { PasswordRequirements } from "@/components/auth/PasswordRequirements";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { dashboardPathForUsuario } from "@/lib/auth-routing";
import { mensajeDesdeAxios } from "@/lib/api-error";
import {
  cambiarPasswordSchema,
  type CambiarPasswordFormValues,
} from "@/schemas/auth.schema";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/stores/auth.store";

export function CambiarPasswordForm() {
  const router = useRouter();
  const usuario = useAuthStore((s) => s.usuario);
  const setUsuario = useAuthStore((s) => s.setUsuario);
  const logout = useAuthStore((s) => s.logout);
  const [loading, setLoading] = useState(false);

  const form = useForm<CambiarPasswordFormValues>({
    resolver: zodResolver(cambiarPasswordSchema),
    defaultValues: {
      passwordActual: "",
      passwordNueva: "",
      confirmarPassword: "",
    },
  });

  const passwordNueva = form.watch("passwordNueva");

  const onSubmit = form.handleSubmit(async (values) => {
    setLoading(true);
    try {
      await authService.cambiarPassword({
        passwordActual: values.passwordActual,
        passwordNueva: values.passwordNueva,
      });
      const actualizado = await authService.me();
      setUsuario(actualizado);
      toast.success("Contraseña actualizada");
      router.replace(dashboardPathForUsuario(actualizado));
    } catch (error) {
      toast.error(mensajeDesdeAxios(error));
    } finally {
      setLoading(false);
    }
  });

  const cerrarSesion = async () => {
    await logout();
    router.replace("/login");
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Cambiar contraseña</CardTitle>
        {usuario?.cambioPswd ? (
          <p className="text-sm text-amber-800 dark:text-amber-200">
            Debe actualizar su contraseña antes de continuar (primer ingreso o clave
            restablecida por un administrador).
          </p>
        ) : null}
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-4">
          <PasswordField
            id="passwordActual"
            label="Contraseña actual"
            autoComplete="current-password"
            error={form.formState.errors.passwordActual?.message}
            {...form.register("passwordActual")}
          />
          <PasswordField
            id="passwordNueva"
            label="Nueva contraseña"
            autoComplete="new-password"
            error={form.formState.errors.passwordNueva?.message}
            {...form.register("passwordNueva")}
          />
          <PasswordRequirements value={passwordNueva ?? ""} />
          <PasswordField
            id="confirmarPassword"
            label="Confirmar nueva contraseña"
            autoComplete="new-password"
            error={form.formState.errors.confirmarPassword?.message}
            {...form.register("confirmarPassword")}
          />
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button type="submit" disabled={loading} className="sm:flex-1">
              {loading ? "Guardando…" : "Guardar contraseña"}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => void cerrarSesion()}
            >
              Cerrar sesión
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}