"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  ArrowRight,
  Loader2,
  Lock,
  Shield,
  User,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { useForm } from "react-hook-form";
import { avisos } from "@/lib/avisos";

import { PasswordInput } from "@/components/shared/password-input";
import { Aviso } from "@/components/shared/aviso";
import { Campo } from "@/components/shared/campo";
import { Input } from "@/components/ui/input";
import { enfocarPrimerInvalido } from "@/lib/foco-formulario";
import { useEnvio } from "@/hooks/use-envio";
import { MENSAJE_DEMASIADOS_INTENTOS } from "@/constants/auth";
import { codigoHttp, mensajeDesdeAxios } from "@/lib/api-error";
import { destinoTrasLogin } from "@/lib/auth-routing";
import { loginSchema, type LoginFormValues } from "@/schemas/auth.schema";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/stores/auth.store";
import { cn } from "@/lib/utils";

export function LoginForm() {
  const router = useRouter();
  const setSession = useAuthStore((s) => s.setSession);
  const [errorServidor, setErrorServidor] = useState<string | null>(null);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: "", password: "" },
    mode: "onTouched",
  });

  const usernameError = form.formState.errors.username?.message;
  const passwordError = form.formState.errors.password?.message;

  const loginFn = useCallback(
    async (values: LoginFormValues) => {
      const data = await authService.login(values);
      setSession(data);
      avisos.exito(`Bienvenido, ${data.usuario.nombre}`);
      const params = new URLSearchParams(window.location.search);
      const next = params.get("next");
      router.replace(destinoTrasLogin(data.usuario, next));
    },
    [router, setSession],
  );

  const { enviar, enviando, error, limpiarError } = useEnvio(loginFn);

  const onSubmit = form.handleSubmit(
    async (values) => {
      limpiarError();
      setErrorServidor(null);
      try {
        await enviar(values);
      } catch (e) {
        const code = codigoHttp(e);
        if (code === 401) setErrorServidor("Credenciales inválidas");
        else if (code === 429) setErrorServidor(MENSAJE_DEMASIADOS_INTENTOS);
        else setErrorServidor(mensajeDesdeAxios(e));
      }
    },
    (errors) => enfocarPrimerInvalido(errors, form.setFocus),
  );

  const errorFormulario = errorServidor ?? error;

  return (
    <form onSubmit={onSubmit} className="login-form-fields space-y-3.5" noValidate>
      {errorFormulario ? (
        <Aviso variante="error" descripcion={errorFormulario} />
      ) : null}

      <Campo
        etiqueta="Usuario"
        requerido
        error={usernameError}
        ayuda={
          usernameError
            ? undefined
            : "Formato institucional: nombre.apellido"
        }
        className={cn("login-field", usernameError && "login-field--error")}
      >
        <div className="login-input-shell login-input-wrap relative [&_label]:login-label">
          <User
            className="login-input-icon login-input-icon-slot pointer-events-none absolute top-1/2 left-3.5 z-10 size-[1.125rem] -translate-y-1/2"
            aria-hidden
          />
          <Input
            autoComplete="username"
            placeholder="nombre.apellido"
            className="login-input h-11 rounded-none border-0 bg-transparent pl-11 shadow-none ring-0 focus-visible:ring-0"
            {...form.register("username")}
          />
        </div>
      </Campo>

      <Campo
        etiqueta="Contraseña"
        requerido
        error={passwordError}
        className={cn("login-field", passwordError && "login-field--error")}
      >
        <PasswordInput
          placeholder="Tu contraseña"
          autoComplete="current-password"
          leadingIcon={<Lock className="size-[1.125rem]" aria-hidden />}
          wrapClassName="login-input-shell login-password-wrap"
          inputClassName="login-input h-11 rounded-none border-0 bg-transparent pl-11 shadow-none ring-0 focus-visible:ring-0"
          {...form.register("password")}
        />
      </Campo>

      <div className="space-y-2.5 pt-0">
        <button
          type="submit"
          className="login-submit-btn"
          disabled={enviando}
        >
          {enviando ? (
            <>
              <Loader2
                className="size-5 shrink-0 animate-spin motion-reduce:animate-none"
                aria-hidden
              />
              <span>Ingresando…</span>
            </>
          ) : (
            <>
              <span>Ingresar al portal</span>
              <ArrowRight
                className="login-submit-arrow size-5 shrink-0 motion-reduce:translate-x-0"
                aria-hidden
              />
            </>
          )}
        </button>

        <p className="login-trust-strip">
          <Shield className="size-3.5 shrink-0 text-[var(--login-link)]" aria-hidden />
          <span>Acceso exclusivo para la comunidad educativa</span>
        </p>
      </div>

      <div className="login-form-divider max-lg:my-0.5" role="separator" aria-hidden />

      <div>
        <Link href="/" className="login-public-site-link group">
          <ArrowLeft
            className="size-4 shrink-0 transition-transform duration-200 group-hover:-translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
            aria-hidden
          />
          <span>Volver al sitio público</span>
        </Link>
      </div>
    </form>
  );
}