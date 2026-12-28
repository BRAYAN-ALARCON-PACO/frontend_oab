"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";

import { PasswordField } from "@/components/auth/PasswordField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { codigoHttp, mensajeDesdeAxios } from "@/lib/api-error";
import { dashboardPathForUsuario } from "@/lib/auth-routing";
import { loginSchema, type LoginFormValues } from "@/schemas/auth.schema";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/stores/auth.store";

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
      router.replace(dashboardPathForUsuario(data.usuario));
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
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="username">Usuario</Label>
        <Input id="username" autoComplete="username" {...form.register("username")} />
        {form.formState.errors.username ? (
          <p className="login-field-error text-xs">{form.formState.errors.username.message}</p>
        ) : null}
      </div>

      <PasswordField
        id="password"
        label="Contraseña"
        autoComplete="current-password"
        error={form.formState.errors.password?.message}
        {...form.register("password")}
      />

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Ingresando…" : "Ingresar"}
      </Button>

      <p className="login-public-link text-center text-xs">
        <Link href="/" className="underline underline-offset-2">
          Volver al sitio público
        </Link>
      </p>
    </form>
  );
}