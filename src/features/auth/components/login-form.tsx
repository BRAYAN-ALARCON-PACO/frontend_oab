"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Loader2,
  Lock,
  Shield,
  User,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";

import { PasswordField } from "@/components/auth/PasswordField";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MENSAJE_DEMASIADOS_INTENTOS } from "@/constants/auth";
import { codigoHttp, mensajeDesdeAxios } from "@/lib/api-error";
import { destinoTrasLogin } from "@/lib/auth-routing";
import { loginSchema, type LoginFormValues } from "@/schemas/auth.schema";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/stores/auth.store";
import { cn } from "@/lib/utils";

function FieldError({ message }: { message: string }) {
  return (
    <p className="login-field-error flex items-start gap-1.5 text-xs" role="alert">
      <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden />
      <span>{message}</span>
    </p>
  );
}

export function LoginForm() {
  const router = useRouter();
  const setSession = useAuthStore((s) => s.setSession);
  const [loading, setLoading] = useState(false);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: "", password: "" },
    mode: "onTouched",
  });

  const usernameError = form.formState.errors.username?.message;
  const passwordError = form.formState.errors.password?.message;

  const onSubmit = form.handleSubmit(async (values) => {
    setLoading(true);
    try {
      const data = await authService.login(values);
      setSession(data);
      toast.success(`Bienvenido, ${data.usuario.nombre}`);
      const params = new URLSearchParams(window.location.search);
      const next = params.get("next");
      router.replace(destinoTrasLogin(data.usuario, next));
    } catch (error) {
      const code = codigoHttp(error);
      if (code === 401) {
        toast.error("Credenciales inválidas");
      } else if (code === 429) {
        toast.error(MENSAJE_DEMASIADOS_INTENTOS);
      } else {
        toast.error(mensajeDesdeAxios(error));
      }
    } finally {
      setLoading(false);
    }
  });

  return (
    <form onSubmit={onSubmit} className="login-form-fields space-y-3.5" noValidate>
      <div
        className={cn(
          "login-field space-y-2",
          usernameError && "login-field--error",
        )}
      >
        <Label htmlFor="username" className="login-label">
          Usuario
        </Label>
        <div className="login-input-shell login-input-wrap relative">
          <User
            className="login-input-icon login-input-icon-slot pointer-events-none absolute top-1/2 left-3.5 size-[1.125rem] -translate-y-1/2"
            aria-hidden
          />
          <Input
            id="username"
            autoComplete="username"
            placeholder="nombre.apellido"
            aria-invalid={!!usernameError}
            className="login-input h-11 rounded-none border-0 bg-transparent pl-11 shadow-none ring-0 focus-visible:ring-0"
            {...form.register("username")}
          />
        </div>
        {usernameError ? (
          <FieldError message={usernameError} />
        ) : (
          <p className="login-field-hint text-xs">
            Formato institucional: <span className="font-medium">nombre.apellido</span>
          </p>
        )}
      </div>

      <PasswordField
        id="password"
        label="Contraseña"
        placeholder="Tu contraseña"
        autoComplete="current-password"
        error={passwordError}
        leadingIcon={<Lock className="size-[1.125rem]" aria-hidden />}
        className={cn("login-field space-y-2", passwordError && "login-field--error")}
        labelClassName="login-label"
        inputWrapClassName="login-input-shell login-password-wrap"
        inputClassName="login-input h-11 rounded-none border-0 bg-transparent pl-11 shadow-none ring-0 focus-visible:ring-0"
        errorWithIcon
        errorClassName="login-field-error flex items-start gap-1.5 !text-inherit"
        {...form.register("password")}
      />

      <div className="space-y-2.5 pt-0">
        <button
          type="submit"
          className="login-submit-btn"
          disabled={loading}
        >
          {loading ? (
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