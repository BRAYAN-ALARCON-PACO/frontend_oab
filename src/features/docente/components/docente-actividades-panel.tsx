"use client";

import { useEffect, useState } from "react";

import { fetchMisActividades } from "@/services/docente.service";
import { useDocenteStore } from "@/stores/docente.store";
import { mensajeDesdeApi } from "@/lib/api-error";
import { avisos } from "@/lib/avisos";

type Actividad = {
  idActividad: number;
  descripcion: string;
  fecha: string;
  materia: { nombre: string } | null;
};

export function DocenteActividadesPanel() {
  const gestion = useDocenteStore((s) => s.gestion);
  const curso = useDocenteStore((s) => s.curso);
  const [items, setItems] = useState<Actividad[]>([]);

  useEffect(() => {
    void (async () => {
      try {
        const data = await fetchMisActividades({
          gestion: gestion ?? undefined,
          idGrado: curso?.idGrado,
          idParalelo: curso?.idParalelo,
        });
        setItems(Array.isArray(data) ? (data as Actividad[]) : []);
      } catch (e) {
        avisos.error(mensajeDesdeApi(e));
      }
    })();
  }, [gestion, curso]);

  return (
    <ul className="space-y-2 text-sm">
      {items.map((a) => (
        <li
          key={a.idActividad}
          className="rounded-xl border border-border/70 px-4 py-3"
        >
          <p className="font-medium">{a.descripcion}</p>
          <p className="text-xs text-muted-foreground">
            {a.fecha} · {a.materia?.nombre ?? "Materia"}
          </p>
        </li>
      ))}
      {!items.length ? (
        <li className="text-muted-foreground">No hay actividades registradas.</li>
      ) : null}
    </ul>
  );
}