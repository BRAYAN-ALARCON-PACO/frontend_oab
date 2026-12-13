"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { nombreCompleto } from "@/lib/usuario-display";
import { useAuthStore } from "@/stores/auth.store";

export function DashboardResumen({ titulo }: { titulo: string }) {
  const usuario = useAuthStore((s) => s.usuario);

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>{titulo}</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Hola{usuario ? `, ${nombreCompleto(usuario)}` : ""}. Use el menú lateral para
          navegar por las secciones disponibles según su rol.
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Sesión</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>
            Rol:{" "}
            <span className="font-medium capitalize text-foreground">
              {usuario?.rol?.nombre ?? "—"}
            </span>
          </p>
          <p>
            Username:{" "}
            <span className="font-medium text-foreground">@{usuario?.username}</span>
          </p>
          {usuario?.cambioPswd ? (
            <p className="text-amber-700 dark:text-amber-300">
              Tiene un cambio de contraseña pendiente.
            </p>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}