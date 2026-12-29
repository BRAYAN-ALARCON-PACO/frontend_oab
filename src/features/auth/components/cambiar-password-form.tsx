"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";

import { PasswordField } from "@/components/auth/PasswordField";
import { PasswordRequirements } from "@/components/auth/PasswordRequirements";
import { MENSAJE_DEMASIADOS_INTENTOS } from "@/constants/auth";
import { codigoHttp, mensajeDesdeAxios } from "@/lib/api-error";
import { destinoTrasLogin } from "@/lib/auth-routing";
import { cn } from "@/lib/utils";
import {
  cambiarPasswordSchema,
  type CambiarPasswordFormValues,
} from "@/schemas/auth.schema";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/stores/auth.store";

export function CambiarPasswordForm() {
  const router = useRouter();
  const usuario = useAuthStore((s) => s.usuario);
  const setSession = useAuthStore((s) => s.setSession);
  const logout = useAuthStore((s) => s.logout);
  const [loading, setLoading] = useState(false);

  const form = useForm<CambiarPasswordFormValues>({
    resolver: zodResolver(cambiarPasswordSchema),
    defaultValues: {
      passwordActual: "",
      passwordNueva: "",
      confirmarPassword: "",
    },
    mode: "onTouched",
  });

  const passwordNueva = form.watch("passwordNueva");

  const onSubmit = form.handleSubmit(async (values) => {
    const username = usuario?.username;
    if (!username) {
      toast.error("No se pudo identificar su usuario. Cierre sesión e ingrese de nuevo.");
      return;
    }

    setLoading(true);
    try {
      await authService.cambiarPassword({
        passwordActual: values.passwordActual,
        passwordNueva: values.passwordNueva,
      });

      try {
        const data = await authService.login({
          username,
          password: values.passwordNueva,
        });
        setSession(data);
        toast.success("Contraseña actualizada");
        router.replace(destinoTrasLogin(data.usuario, null));
      } catch {
        await logout();
        router.replace("/login?passwordActualizada=1");
      }
    } catch (error) {
      const code = codigoHttp(error);
      if (code === 429) {
        toast.error(MENSAJE_DEMASIADOS_INTENTOS);
      } else {
        toast.error(mensajeDesdeAxios(error));
      }
    } finally {
      setLoading(false);
    }
  });

  const cerrarSesion = async () => {
    await logout();
    router.replace("/login");
  };

  return (
    <form
      onSubmit={onSubmit}
      className="login-form-fields login-cambiar-password-form space-y-3"
      noValidate
    >
      <PasswordField
        id="passwordActual"
        label="Contraseña actual"
        autoComplete="current-password"
        error={form.formState.errors.passwordActual?.message}
        leadingIcon={<Lock className="size-[1.125rem]" aria-hidden />}
        errorWithIcon
        className={cn(
          "login-field space-y-2",
          form.formState.errors.passwordActual && "login-field--error",
        )}
        labelClassName="login-label"
        inputWrapClassName="login-input-shell login-password-wrap"
        inputClassName="login-input h-11 rounded-none border-0 bg-transparent pl-11 shadow-none ring-0 focus-visible:ring-0"
        errorClassName="login-field-error flex items-start gap-1.5 !text-inherit"
        {...form.register("passwordActual")}
      />

      <PasswordField
        id="passwordNueva"
        label="Nueva contraseña"
        autoComplete="new-password"
        error={form.formState.errors.passwordNueva?.message}
        leadingIcon={<Lock className="size-[1.125rem]" aria-hidden />}
        errorWithIcon
        className={cn(
          "login-field space-y-2",
          form.formState.errors.passwordNueva && "login-field--error",
        )}
        labelClassName="login-label"
        inputWrapClassName="login-input-shell login-password-wrap"
        inputClassName="login-input h-11 rounded-none border-0 bg-transparent pl-11 shadow-none ring-0 focus-visible:ring-0"
        errorClassName="login-field-error flex items-start gap-1.5 !text-inherit"
        {...form.register("passwordNueva")}
      />

      <PasswordRequirements value={passwordNueva ?? ""} />

      <PasswordField
        id="confirmarPassword"
        label="Confirmar nueva contraseña"
        autoComplete="new-password"
        error={form.formState.errors.confirmarPassword?.message}
        leadingIcon={<Lock className="size-[1.125rem]" aria-hidden />}
        errorWithIcon
        className={cn(
          "login-field space-y-2",
          form.formState.errors.confirmarPassword && "login-field--error",
        )}
        labelClassName="login-label"
        inputWrapClassName="login-input-shell login-password-wrap"
        inputClassName="login-input h-11 rounded-none border-0 bg-transparent pl-11 shadow-none ring-0 focus-visible:ring-0"
        errorClassName="login-field-error flex items-start gap-1.5 !text-inherit"
        {...form.register("confirmarPassword")}
      />

      <div className="flex flex-col gap-2 pt-1 sm:flex-row">
        <button
          type="submit"
          className="login-submit-btn sm:flex-1"
          disabled={loading}
        >
          {loading ? (
            <>
              <Loader2
                className="size-5 shrink-0 animate-spin motion-reduce:animate-none"
                aria-hidden
              />
              <span>Guardando…</span>
            </>
          ) : (
            <span>Guardar contraseña</span>
          )}
        </button>
        <button
          type="button"
          className="login-secondary-btn"
          onClick={() => void cerrarSesion()}
          disabled={loading}
        >
          Cerrar sesión
        </button>
      </div>
    </form>
  );
}