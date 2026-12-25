"use client";

import { DocenteCursosAsistenciaVista } from "@/features/docente/components/cursos/docente-cursos-asistencia-vista";
import { DocenteCursosBoletinVista } from "@/features/docente/components/cursos/docente-cursos-boletin-vista";
import {
  idsDesdeSearchParams,
  type DocenteCursosVista,
} from "@/features/docente/components/cursos/docente-cursos-query";
import { DocenteCursosPortada } from "@/features/docente/components/cursos/docente-cursos-portada";
import { DocenteCursosTrimestreVista } from "@/features/docente/components/cursos/docente-cursos-trimestre-vista";
import { fetchDocenteContexto } from "@/services/docente.service";
import { useDocenteStore } from "@/stores/docente.store";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";

function vistaDesdeParams(params: URLSearchParams): DocenteCursosVista {
  const raw = params.get("vista");
  if (raw === "asistencia" || raw === "trim" || raw === "boletin") return raw;
  return "portada";
}

export function DocenteCursosHub() {
  const router = useRouter();
  const params = useSearchParams();
  const gestion = useDocenteStore((s) => s.gestion);
  const curso = useDocenteStore((s) => s.curso);
  const idMateria = useDocenteStore((s) => s.idMateria);

  useEffect(() => {
    const seccion = params.get("seccion");
    if (!seccion) return;

    void (async () => {
      const next = new URLSearchParams(params.toString());
      next.delete("seccion");
      if (seccion === "asistencia" && curso) {
        next.set("vista", "asistencia");
        next.set("idGrado", String(curso.idGrado));
        next.set("idParalelo", String(curso.idParalelo));
      } else if (
        (seccion === "notas" || seccion === "actividades") &&
        curso &&
        idMateria != null
      ) {
        try {
          const ctx = await fetchDocenteContexto(gestion ?? undefined);
          const tri =
            ctx.trimestresGestion.find((t) => t.estado) ??
            ctx.trimestresGestion.at(-1);
          if (tri) {
            next.set("vista", "trim");
            next.set("idGrado", String(curso.idGrado));
            next.set("idParalelo", String(curso.idParalelo));
            next.set("idMateria", String(idMateria));
            next.set("idTrimestre", String(tri.idTrimestre));
          } else {
            next.set("vista", "portada");
          }
        } catch {
          next.set("vista", "portada");
        }
      } else {
        next.set("vista", "portada");
      }
      router.replace(`/docente/cursos?${next.toString()}`);
    })();
  }, [curso, gestion, idMateria, params, router]);

  const vista = vistaDesdeParams(params);
  const ids = idsDesdeSearchParams(params);

  if (vista === "asistencia") {
    if (ids.idGrado == null || ids.idParalelo == null) {
      return <DocenteCursosPortada />;
    }
    return (
      <DocenteCursosAsistenciaVista
        idGrado={ids.idGrado}
        idParalelo={ids.idParalelo}
        idMateria={ids.idMateria ?? undefined}
        fechaInicial={ids.fecha}
      />
    );
  }

  if (vista === "trim") {
    if (
      ids.idGrado == null ||
      ids.idParalelo == null ||
      ids.idMateria == null ||
      ids.idTrimestre == null
    ) {
      return <DocenteCursosPortada />;
    }
    return (
      <DocenteCursosTrimestreVista
        idGrado={ids.idGrado}
        idParalelo={ids.idParalelo}
        idMateria={ids.idMateria}
        idTrimestre={ids.idTrimestre}
      />
    );
  }

  if (vista === "boletin") {
    if (
      ids.idGrado == null ||
      ids.idParalelo == null ||
      ids.idMateria == null
    ) {
      return <DocenteCursosPortada />;
    }
    return (
      <DocenteCursosBoletinVista
        idGrado={ids.idGrado}
        idParalelo={ids.idParalelo}
        idMateria={ids.idMateria}
      />
    );
  }

  return <DocenteCursosPortada />;
}