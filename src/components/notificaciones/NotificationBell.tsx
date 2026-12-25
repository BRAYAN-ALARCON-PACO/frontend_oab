"use client";

import { Bell } from "lucide-react";
import { useEffect, useState } from "react";

import { API_ROUTES } from "@/constants/api";
import { api } from "@/services/api";

type Contador = { noLeidas: number };

export function NotificationBell() {
  const [noLeidas, setNoLeidas] = useState(0);

  useEffect(() => {
    let activo = true;
    const cargar = async () => {
      try {
        const { data } = await api.get<Contador>(API_ROUTES.notificacion.contador);
        if (activo) setNoLeidas(data.noLeidas);
      } catch {
        /* sin sesión */
      }
    };
    void cargar();
    const id = window.setInterval(() => void cargar(), 45_000);
    return () => {
      activo = false;
      window.clearInterval(id);
    };
  }, []);

  return (
    <span className="relative inline-flex items-center" title="Notificaciones">
      <Bell className="h-5 w-5" aria-hidden />
      {noLeidas > 0 ? (
        <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold text-destructive-foreground">
          {noLeidas > 99 ? "99+" : noLeidas}
        </span>
      ) : null}
    </span>
  );
}