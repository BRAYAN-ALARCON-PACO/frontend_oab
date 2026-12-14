"use client";

import { useEffect, useState } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { listarComunicadosPorParalelo } from "@/features/aviso/services/comunicado.service";
import type { ComunicadoPublico } from "@/features/aviso/types/comunicado";
import { mensajeDesdeApi } from "@/lib/api-error";
import type { EstudianteSupervisado } from "@/schemas/tutor.schema";

type Props = {
  estudiante: EstudianteSupervisado;
};

function SinCursoVigente() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Comunicados del curso</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground text-sm">
          No hay inscripción vigente para este estudiante; no se pueden cargar
          comunicados.
        </p>
      </CardContent>
    </Card>
  );
}

export function TutorComunicadosPanel({ estudiante }: Props) {
  const curso = estudiante.curso;
  const [items, setItems] = useState<ComunicadoPublico[]>([]);
  const [cargando, setCargando] = useState(Boolean(curso));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!curso) return;

    let activo = true;
    setCargando(true);
    setError(null);
    void listarComunicadosPorParalelo(curso.idGrado, curso.idParalelo)
      .then((data) => {
        if (activo) setItems(data);
      })
      .catch((err: unknown) => {
        if (activo) {
          setItems([]);
          setError(mensajeDesdeApi(err));
        }
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, [curso]);

  if (!curso) {
    return <SinCursoVigente />;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Comunicados del curso</CardTitle>
        <p className="text-muted-foreground text-sm">
          {curso.nivel} · {curso.grado} {curso.paralelo}
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {cargando ? (
          <p className="text-muted-foreground text-sm">Cargando…</p>
        ) : null}
        {error ? <p className="text-destructive text-sm">{error}</p> : null}
        {!cargando && !error && items.length === 0 ? (
          <p className="text-muted-foreground text-sm">
            No hay comunicados para este curso.
          </p>
        ) : null}
        <ul className="space-y-3">
          {items.map((item) => (
            <li
              key={item.idComunicado}
              className="rounded-lg border p-4 text-sm"
            >
              <p className="font-medium">{item.titulo}</p>
              <p className="text-muted-foreground">
                {item.fechaEvento} · {item.horaEvento.slice(0, 5)}
                {item.materia?.nombre ? ` · ${item.materia.nombre}` : ""}
              </p>
              <p className="mt-2 whitespace-pre-wrap">{item.descripcion}</p>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}