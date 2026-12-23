"use client";

import { Input } from "@/components/ui/input";
import { useEstudiantesMateriaDocente } from "@/features/docente/hooks/use-estudiantes-materia-docente";
import { cn } from "@/lib/utils";
import { useMemo, useState } from "react";

export type EstudianteMateriaOpcion = {
  idInscripcion: number;
  idUsuarioEstudiante: number;
  nombre: string;
  rude: string;
  cursoLabel: string;
};

export function DocenteEstudianteMateriaSelect({
  idMateria,
  gestion,
  curso,
  valueMode,
  value,
  onChange,
  className,
  disabled,
}: {
  idMateria: number | null;
  gestion?: number;
  curso?: { idGrado: number; idParalelo: number } | null;
  valueMode: "usuario" | "inscripcion";
  value: number | null;
  onChange: (id: number | null) => void;
  className?: string;
  disabled?: boolean;
}) {
  const { estudiantes, loading } = useEstudiantesMateriaDocente(
    idMateria,
    gestion,
    curso,
  );
  const [busqueda, setBusqueda] = useState("");

  const opciones = useMemo<EstudianteMateriaOpcion[]>(
    () =>
      estudiantes.map((e) => ({
        idInscripcion: e.idInscripcion,
        idUsuarioEstudiante: e.idUsuarioEstudiante,
        nombre: e.nombre,
        rude: e.rude,
        cursoLabel: `${e.curso.grado} ${e.curso.paralelo}`.trim(),
      })),
    [estudiantes],
  );

  const filtradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return opciones;
    return opciones.filter(
      (o) =>
        o.nombre.toLowerCase().includes(q) ||
        o.rude.toLowerCase().includes(q) ||
        o.cursoLabel.toLowerCase().includes(q),
    );
  }, [busqueda, opciones]);

  const selectValue = value ?? "";

  return (
    <div className={cn("space-y-2", className)}>
      <label className="text-sm font-medium">Estudiante</label>
      <Input
        placeholder="Buscar por nombre, RUDE o curso…"
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
        className="max-w-md"
        disabled={disabled || loading || idMateria == null}
      />
      <select
        className="w-full max-w-md rounded-lg border border-border bg-background px-2 py-2 text-sm"
        value={selectValue}
        disabled={disabled || loading || idMateria == null}
        onChange={(e) => {
          const v = e.target.value;
          onChange(v === "" ? null : Number(v));
        }}
      >
        <option value="">
          {loading
            ? "Cargando estudiantes…"
            : idMateria == null
              ? "Selecciona materia arriba"
              : "Elegir estudiante…"}
        </option>
        {filtradas.map((o) => {
          const id =
            valueMode === "usuario" ? o.idUsuarioEstudiante : o.idInscripcion;
          return (
            <option key={`${o.idInscripcion}-${valueMode}`} value={id}>
              {o.nombre} — {o.cursoLabel}
            </option>
          );
        })}
      </select>
      <p className="text-xs text-muted-foreground">
        Solo estudiantes inscritos en cursos donde dictas la materia seleccionada.
      </p>
    </div>
  );
}