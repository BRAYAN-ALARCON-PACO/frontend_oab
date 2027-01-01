"use client";

import { useEffect, useState } from "react";

import { API_ROUTES } from "@/constants/api";
import { api } from "@/services/api";
import { useAuthStore } from "@/stores/auth.store";
import { mensajeDesdeApi } from "@/lib/api-error";
import { avisos } from "@/lib/avisos";

export function DocenteListadoApiPanel({
  tipo,
}: {
  tipo: "observaciones" | "citaciones" | "comunicados" | "alertas" | "notificaciones";
}) {
  const usuario = useAuthStore((s) => s.usuario);
  const [items, setItems] = useState<Record<string, unknown>[]>([]);

  useEffect(() => {
    if (!usuario) return;
    void (async () => {
      try {
        let url = "";
        switch (tipo) {
          case "observaciones":
            url = `/observacion/docente/${usuario.idUsuario}`;
            break;
          case "citaciones":
            url = `/citacion/docente/${usuario.idUsuario}`;
            break;
          case "comunicados":
            url = API_ROUTES.comunicado.list;
            break;
          case "alertas":
            url = "/alerta";
            break;
          case "notificaciones":
            url = API_ROUTES.notificacion.list({ limit: 50 });
            break;
        }
        const { data } = await api.get<unknown>(url);
        const listado =
          data &&
          typeof data === "object" &&
          "items" in data &&
          Array.isArray((data as { items: unknown }).items)
            ? (data as { items: Record<string, unknown>[] }).items
            : Array.isArray(data)
              ? data
              : [];
        setItems(listado);
      } catch (e) {
        avisos.error(mensajeDesdeApi(e));
      }
    })();
  }, [tipo, usuario]);

  return (
    <ul className="space-y-2 text-sm">
      {items.map((item, i) => (
        <li key={i} className="rounded-xl border border-border/70 px-4 py-3">
          <pre className="whitespace-pre-wrap text-xs opacity-80">
            {JSON.stringify(item, null, 0).slice(0, 280)}
            …
          </pre>
        </li>
      ))}
      {!items.length ? (
        <li className="text-muted-foreground">Sin registros.</li>
      ) : null}
    </ul>
  );
}