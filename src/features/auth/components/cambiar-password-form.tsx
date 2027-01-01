"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { useForm } from "react-hook-form";
import { avisos } from "@/lib/avisos";

import { PasswordRequirements } from "@/components/auth/PasswordRequirements";
import { Aviso } from "@/components/shared/aviso";
import { Campo } from "@/components/shared/campo";
import { FormActions } from "@/components/shared/form-actions";
import { PasswordInput } from "@/components/shared/password-input";
import { Button } from "@/components/ui/button";
import { MENSAJE_DEMASIADOS_INTENTOS } from "@/constants/auth";
import { codigoHttp, mensajeDesdeAxios } from "@/lib/api-error";
import { destinoTrasLogin } from "@/lib/auth-routing";
import { enfocarPrimerInvalido } from "@/lib/foco-formulario";
import { cn } from "@/lib/utils";
import {
  cambiarPasswordSchema,
  type CambiarPasswordFormValues,
} from "@/schemas/auth.schema";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/stores/auth.store";
import { useEnvio } from "@/hooks/use-envio";

export function CambiarPasswordForm() {
  const router = useRouter();
  const usuario = useAuthStore((s) => s.usuario);
  const setSession = useAuthStore((s) => s.setSession);
  const logout = useAuthStore((s) => s.logout);
  const [errorServidor, setErrorServidor] = useState<string | null>(null);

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

  const guardarFn = useCallback(
    async (values: CambiarPasswordFormValues) => {
      const username = usuario?.username;
      if (!username) {
        throw new Error(
          "No se pudo identificar su usuario. Cierre sesión e ingrese de nuevo.",
        );
      }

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
        avisos.exito("Contraseña actualizada");
        router.replace(destinoTrasLogin(data.usuario, null));
      } catch {
        await logout();
        router.replace("/login?passwordActualizada=1");
      }
    },
    [logout, router, setSession, usuario?.username],
  );

  const { enviar, enviando, error, limpiarError } = useEnvio(guardarFn);

  const onSubmit = form.handleSubmit(
    async (values) => {
      limpiarError();
      setErrorServidor(null);
      try {
        await enviar(values);
      } catch (e) {
        const code = codigoHttp(e);
        if (code === 429) setErrorServidor(MENSAJE_DEMASIADOS_INTENTOS);
        else setErrorServidor(mensajeDesdeAxios(e));
      }
    },
    (errors) => enfocarPrimerInvalido(errors, form.setFocus),
  );

  const cerrarSesion = async () => {
    await logout();
    router.replace("/login");
  };

  const errorFormulario = errorServidor ?? error;

  return (
    <form
      onSubmit={onSubmit}
      className="login-form-fields login-cambiar-password-form space-y-3"
      noValidate
    >
      {errorFormulario ? (
        <Aviso variante="error" descripcion={errorFormulario} />
      ) : null}

      <Campo
        etiqueta="Contraseña actual"
        requerido
        error={form.formState.errors.passwordActual?.message}
        className={cn(
          "login-field",
          form.formState.errors.passwordActual && "login-field--error",
        )}
      >
        <PasswordInput
          autoComplete="current-password"
          leadingIcon={<Lock className="size-[1.125rem]" aria-hidden />}
          wrapClassName="login-input-shell login-password-wrap"
          inputClassName="login-input h-11 rounded-none border-0 bg-transparent pl-11 shadow-none ring-0 focus-visible:ring-0"
          {...form.register("passwordActual")}
        />
      </Campo>

      <Campo
        etiqueta="Nueva contraseña"
        requerido
        error={form.formState.errors.passwordNueva?.message}
        className={cn(
          "login-field",
          form.formState.errors.passwordNueva && "login-field--error",
        )}
      >
        <PasswordInput
          autoComplete="new-password"
          leadingIcon={<Lock className="size-[1.125rem]" aria-hidden />}
          wrapClassName="login-input-shell login-password-wrap"
          inputClassName="login-input h-11 rounded-none border-0 bg-transparent pl-11 shadow-none ring-0 focus-visible:ring-0"
          {...form.register("passwordNueva")}
        />
      </Campo>

      <PasswordRequirements value={passwordNueva ?? ""} />

      <Campo
        etiqueta="Confirmar nueva contraseña"
        requerido
        error={form.formState.errors.confirmarPassword?.message}
        className={cn(
          "login-field",
          form.formState.errors.confirmarPassword && "login-field--error",
        )}
      >
        <PasswordInput
          autoComplete="new-password"
          leadingIcon={<Lock className="size-[1.125rem]" aria-hidden />}
          wrapClassName="login-input-shell login-password-wrap"
          inputClassName="login-input h-11 rounded-none border-0 bg-transparent pl-11 shadow-none ring-0 focus-visible:ring-0"
          {...form.register("confirmarPassword")}
        />
      </Campo>

      <FormActions
        cancelar={
          <Button
            type="button"
            variant="secondary"
            className="login-secondary-btn w-full rounded-full"
            onClick={() => void cerrarSesion()}
            disabled={enviando}
          >
            Cerrar sesión
          </Button>
        }
        principal={
          <Button
            type="submit"
            loading={enviando}
            loadingText="Guardando…"
            className="login-submit-btn w-full rounded-full"
          >
            Guardar contraseña
          </Button>
        }
      />
    </form>
  );
}