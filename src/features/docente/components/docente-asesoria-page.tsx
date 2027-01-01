"use client";

export const instant = false;

import { useEffect, useState } from "react";

import {
  fetchAsesoriaPanorama,
  fetchAsesoriaRiesgo,
  fetchDocenteConsejo,
} from "@/services/docente.service";
import { useDocenteStore } from "@/stores/docente.store";
import { mensajeDesdeApi } from "@/lib/api-error";
import { avisos } from "@/lib/avisos";

export function DocenteAsesoriaPage() {
  const gestion = useDocenteStore((s) => s.gestion);
  const curso = useDocenteStore((s) => s.curso);
  const [panorama, setPanorama] = useState<unknown>(null);
  const [riesgo, setRiesgo] = useState<unknown>(null);

  useEffect(() => {
    if (!curso?.esAsesor) return;
    void (async () => {
      try {
        setPanorama(
          await fetchAsesoriaPanorama(
            curso.idGrado,
            curso.idParalelo,
            gestion ?? undefined,
          ),
        );
        setRiesgo(
          await fetchAsesoriaRiesgo(
            curso.idGrado,
            curso.idParalelo,
            gestion ?? undefined,
          ),
        );
      } catch (e) {
        avisos.error(mensajeDesdeApi(e));
      }
    })();
  }, [curso, gestion]);

  if (!curso?.esAsesor) {
    return (
      <p className="text-sm text-muted-foreground">
        No eres asesor del curso seleccionado en esta gestión.
      </p>
    );
  }

  return (
    <div className="space-y-8">
      <section>
        <h3 className="mb-2 font-semibold">Panorama del curso</h3>
        <pre className="max-h-64 overflow-hidden overflow-x-auto whitespace-pre-wrap break-words rounded-xl bg-muted/40 p-3 text-xs">
          {JSON.stringify(panorama, null, 2)}
        </pre>
      </section>
      <section>
        <h3 className="mb-2 font-semibold">Seguimiento en riesgo</h3>
        <pre className="max-h-48 overflow-hidden overflow-x-auto whitespace-pre-wrap break-words rounded-xl bg-muted/40 p-3 text-xs">
          {JSON.stringify(riesgo, null, 2)}
        </pre>
      </section>
      <section>
        <h3 className="mb-2 font-semibold">Consejo (curso)</h3>
        <ConsejoAsesorBlock />
      </section>
    </div>
  );
}

function ConsejoAsesorBlock() {
  const gestion = useDocenteStore((s) => s.gestion);
  const [data, setData] = useState<unknown>(null);

  useEffect(() => {
    void (async () => {
      try {
        setData(await fetchDocenteConsejo(gestion ?? undefined));
      } catch (e) {
        avisos.error(mensajeDesdeApi(e));
      }
    })();
  }, [gestion]);

  return (
    <pre className="max-h-48 overflow-hidden overflow-x-auto whitespace-pre-wrap break-words rounded-xl bg-muted/40 p-3 text-xs">
      {JSON.stringify(data, null, 2)}
    </pre>
  );
}