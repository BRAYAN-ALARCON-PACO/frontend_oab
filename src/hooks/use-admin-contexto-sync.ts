"use client";

import { useEffect } from "react";
import { avisos } from "@/lib/avisos";

import { mensajeDesdeApi } from "@/lib/api-error";
import { fetchAdminContexto } from "@/services/admin.service";
import { useAdminStore } from "@/stores/admin.store";
import { useAuthStore } from "@/stores/auth.store";
import { usePeriodoStore } from "@/stores/periodo.store";

/** Sincroniza gestión (periodo) y nivel (perfil) sin selectores en topbar. */
export function useAdminContextoSync() {
  const usuario = useAuthStore((s) => s.usuario);
  const gestionPeriodo = usePeriodoStore((s) => s.gestion);
  const setContexto = useAdminStore((s) => s.setContexto);
  const idGrado = useAdminStore((s) => s.idGrado);
  const idParalelo = useAdminStore((s) => s.idParalelo);

  const idNivel = usuario?.administrador?.idNivel ?? null;

  useEffect(() => {
    if (!usuario?.administrador) return;
    setContexto({
      gestion: gestionPeriodo,
      idNivel,
    });
  }, [usuario, gestionPeriodo, idNivel, setContexto]);

  useEffect(() => {
    if (idNivel == null) return;
    void (async () => {
      try {
        const ctx = await fetchAdminContexto(gestionPeriodo);
        const nivel = ctx.niveles.find((n) => n.idNivel === idNivel);
        if (!nivel) return;
        if (idGrado != null && idParalelo != null) {
          const ok = nivel.grados.some(
            (g) =>
              g.idGrado === idGrado &&
              g.paralelos.some((p) => p.idParalelo === idParalelo),
          );
          if (ok) return;
        }
        const grado = nivel.grados[0];
        const paralelo = grado?.paralelos[0];
        if (grado && paralelo) {
          setContexto({
            idGrado: grado.idGrado,
            idParalelo: paralelo.idParalelo,
          });
        }
      } catch (e) {
        avisos.error(mensajeDesdeApi(e));
      }
    })();
  }, [idNivel, gestionPeriodo, idGrado, idParalelo, setContexto]);
}