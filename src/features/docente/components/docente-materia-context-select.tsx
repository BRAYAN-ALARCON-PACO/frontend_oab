"use client";

import { useCargarDatos } from "@/hooks/use-cargar-datos";
import { fetchDocenteContexto } from "@/services/docente.service";
import { useDocenteStore } from "@/stores/docente.store";
import { mensajeDesdeApi } from "@/lib/api-error";
import { useCallback, useEffect, useMemo, useState } from "react";
import { avisos } from "@/lib/avisos";

export type MateriaDocenteOpcion = {
  idMateria: number;
  nombre: string;
};

export function useMateriasDocenteContexto() {
  const gestion = useDocenteStore((s) => s.gestion);
  const [materias, setMaterias] = useState<MateriaDocenteOpcion[]>([]);

  const cargar = useCallback(async () => {
    try {
      const ctx = await fetchDocenteContexto(gestion ?? undefined);
      const map = new Map<number, string>();
      for (const c of ctx.cursos) {
        for (const m of c.materias) {
          map.set(m.idMateria, m.nombre);
        }
      }
      setMaterias(
        [...map.entries()]
          .map(([idMateria, nombre]) => ({ idMateria, nombre }))
          .sort((a, b) => a.nombre.localeCompare(b.nombre, "es")),
      );
    } catch (e) {
      avisos.error(mensajeDesdeApi(e));
    }
  }, [gestion]);

  useCargarDatos(cargar, [cargar]);

  return materias;
}

export function DocenteMateriaSelect({
  value,
  onChange,
}: {
  value: number | null;
  onChange: (id: number | null) => void;
}) {
  const materias = useMateriasDocenteContexto();
  const storeMateria = useDocenteStore((s) => s.idMateria);
  const setMateria = useDocenteStore((s) => s.setMateria);

  const efectivo = value ?? storeMateria;

  useEffect(() => {
    if (efectivo == null && materias[0]) {
      onChange(materias[0].idMateria);
      setMateria(materias[0].idMateria);
    }
  }, [efectivo, materias, onChange, setMateria]);

  return (
    <div className="space-y-1">
      <label className="text-sm font-medium">Materia / área</label>
      <select
        className="w-full max-w-md rounded-lg border border-border bg-background px-2 py-2 text-sm"
        value={efectivo ?? ""}
        onChange={(e) => {
          const id = e.target.value ? Number(e.target.value) : null;
          onChange(id);
          if (id != null) setMateria(id);
        }}
      >
        {materias.map((m) => (
          <option key={m.idMateria} value={m.idMateria}>
            {m.nombre}
          </option>
        ))}
      </select>
    </div>
  );
}

export function useAsignacionesDocente() {
  const gestion = useDocenteStore((s) => s.gestion);
  const [filas, setFilas] = useState<
    {
      idGrado: number;
      idParalelo: number;
      idMateria: number;
      label: string;
    }[]
  >([]);

  useEffect(() => {
    void (async () => {
      const ctx = await fetchDocenteContexto(gestion ?? undefined);
      const rows: typeof filas = [];
      for (const c of ctx.cursos) {
        for (const m of c.materias) {
          rows.push({
            idGrado: c.idGrado,
            idParalelo: c.idParalelo,
            idMateria: m.idMateria,
            label: `${m.nombre} · ${c.grado} ${c.paralelo}`,
          });
        }
      }
      setFilas(rows);
    })();
  }, [gestion]);

  return useMemo(() => filas, [filas]);
}