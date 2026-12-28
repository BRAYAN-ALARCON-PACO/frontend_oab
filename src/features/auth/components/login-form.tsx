"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Loader2, Lock, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";

import { PasswordField } from "@/components/auth/PasswordField";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { codigoHttp, mensajeDesdeAxios } from "@/lib/api-error";
import { destinoTrasLogin } from "@/lib/auth-routing";
import { loginSchema, type LoginFormValues } from "@/schemas/auth.schema";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/stores/auth.store";
import { cn } from "@/lib/utils";

export function LoginForm() {
  const router = useRouter();
  const setSession = useAuthStore((s) => s.setSession);
  const [loading, setLoading] = useState(false);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: "", password: "" },
  });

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
      } else if (code !== 429) {
        toast.error(mensajeDesdeAxios(error));
      }
    } finally {
      setLoading(false);
    }
  });

  return (
    <form onSubmit={onSubmit} className="login-form-fields space-y-5">
      <div className="login-field space-y-2">
        <Label htmlFor="username" className="login-label">
          Usuario
        </Label>
        <div className="login-input-wrap relative">
          <User
            className="login-input-icon pointer-events-none absolute top-1/2 left-3.5 size-[1.125rem] -translate-y-1/2"
            aria-hidden
          />
          <Input
            id="username"
            autoComplete="username"
            className="login-input h-12 pl-11"
            {...form.register("username")}
          />
        </div>
        {form.formState.errors.username ? (
          <p className="login-field-error text-xs">
            {form.formState.errors.username.message}
          </p>
        ) : null}
      </div>

      <PasswordField
        id="password"
        label="Contraseña"
        autoComplete="current-password"
        error={form.formState.errors.password?.message}
        leadingIcon={<Lock className="size-[1.125rem]" aria-hidden />}
        className="login-field space-y-2"
        labelClassName="login-label"
        inputClassName="login-input h-12"
        errorClassName="login-field-error"
        {...form.register("password")}
      />

      <button
        type="submit"
        className={cn("login-submit-btn", loading && "login-submit-btn--loading")}
        disabled={loading}
      >
        {loading ? (
          <>
            <Loader2 className="size-5 shrink-0 animate-spin motion-reduce:animate-none" aria-hidden />
            <span>Ingresando…</span>
          </>
        ) : (
          <>
            <span>Ingresar</span>
            <ArrowRight
              className="login-submit-arrow size-5 shrink-0 motion-reduce:translate-x-0"
              aria-hidden
            />
          </>
        )}
      </button>

      <p className="login-public-link pt-1 text-center text-xs">
        <Link href="/" className="underline underline-offset-2">
          Volver al sitio público
        </Link>
      </p>
    </form>
  );
}