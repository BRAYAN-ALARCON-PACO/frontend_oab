"use client";

import { useCargarDatos } from "@/hooks/use-cargar-datos";
import { useCallback, useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAsignacionesDocente } from "@/features/docente/components/docente-materia-context-select";
import { DocenteFeedCard } from "@/features/docente/components/ui/docente-feed-card";
import { DocenteSectionHeader } from "@/features/docente/components/ui/docente-section-header";
import { mensajeDesdeApi } from "@/lib/api-error";
import {
  crearComunicadoDocente,
  fetchComunicadosDocente,
} from "@/services/docente.service";
import { useAuthStore } from "@/stores/auth.store";
import toast from "react-hot-toast";

import {
  AvisoReferenciaAusente,
  avisoReferenciaAusenteVisible,
  propsReferencia,
  ReferenciaDestacadaSuspense,
  useDestacarReferencia,
  useReferenciaDestacada,
} from "@/features/notificacion/lib/referencia-destacada";

type ComunicadoItem = Awaited<ReturnType<typeof fetchComunicadosDocente>>[number];
const getIdComunicado = (c: ComunicadoItem) => c.idComunicado;

export function DocenteComunicadosPanel() {
  return (
    <ReferenciaDestacadaSuspense>
      <DocenteComunicadosPanelInner />
    </ReferenciaDestacadaSuspense>
  );
}

function DocenteComunicadosPanelInner() {
  const { ref, limpiar } = useReferenciaDestacada();
  const usuario = useAuthStore((s) => s.usuario);
  const asignaciones = useAsignacionesDocente();
  const [items, setItems] = useState<ComunicadoItem[]>([]);
  const [listo, setListo] = useState(false);
  const [asignacionKey, setAsignacionKey] = useState("");
  const [form, setForm] = useState({
    titulo: "",
    descripcion: "",
    fechaEvento: new Date().toISOString().slice(0, 10),
    horaEvento: "08:00",
  });

  const asignacion = useMemo(() => {
    const [idGrado, idParalelo, idMateria] = asignacionKey.split(":").map(Number);
    if (!idGrado || !idParalelo || !idMateria) return null;
    return asignaciones.find(
      (a) =>
        a.idGrado === idGrado &&
        a.idParalelo === idParalelo &&
        a.idMateria === idMateria,
    );
  }, [asignacionKey, asignaciones]);

  useEffect(() => {
    if (asignacionKey || !asignaciones[0]) return;
    const a = asignaciones[0];
    const key = `${a.idGrado}:${a.idParalelo}:${a.idMateria}`;
    const timer = window.setTimeout(() => setAsignacionKey(key), 0);
    return () => window.clearTimeout(timer);
  }, [asignacionKey, asignaciones]);


  const cargar = useCallback(async () => {
    if (!usuario) return;
    setListo(false);
    try {
      setItems(await fetchComunicadosDocente(usuario.idUsuario));
    } catch (e) {
      toast.error(mensajeDesdeApi(e));
    } finally {
      setListo(true);
    }
  }, [usuario]);

  useCargarDatos(cargar, [cargar]);

  const cargado = listo && usuario != null;
  useDestacarReferencia({
    ref,
    items,
    cargado,
    getId: getIdComunicado,
    limpiar,
  });
  const avisoAusente = avisoReferenciaAusenteVisible(
    ref,
    cargado,
    items,
    getIdComunicado,
  );

  const crear = async () => {
    if (!asignacion) {
      toast.error("Elige curso y materia");
      return;
    }
    try {
      await crearComunicadoDocente({
        ...form,
        horaEvento: form.horaEvento.length === 5 ? `${form.horaEvento}:00` : form.horaEvento,
        idMateria: asignacion.idMateria,
        idGrado: asignacion.idGrado,
        idParalelo: asignacion.idParalelo,
      });
      toast.success("Comunicado publicado");
      setForm((f) => ({ ...f, titulo: "", descripcion: "" }));
      void cargar();
    } catch (e) {
      toast.error(mensajeDesdeApi(e));
    }
  };

  return (
    <div className="space-y-6">
      <AvisoReferenciaAusente visible={avisoAusente} onDescartar={limpiar} />
      <DocenteSectionHeader title="Comunicados" subtitle="Avisos a familias" />
      <div className="glass-card space-y-4 rounded-2xl border p-4">
        <p className="text-sm font-medium">Nuevo comunicado</p>
        <div className="space-y-1">
          <label className="text-sm font-medium">Curso y materia</label>
          <select
            className="w-full max-w-lg rounded-lg border bg-background px-2 py-2 text-sm"
            value={asignacionKey}
            onChange={(e) => setAsignacionKey(e.target.value)}
          >
            {asignaciones.map((a) => (
              <option
                key={`${a.idGrado}-${a.idParalelo}-${a.idMateria}`}
                value={`${a.idGrado}:${a.idParalelo}:${a.idMateria}`}
              >
                {a.label}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium">Título</label>
          <Input
            value={form.titulo}
            onChange={(e) => setForm((f) => ({ ...f, titulo: e.target.value }))}
          />
        </div>
        <div className="flex flex-wrap gap-3">
          <div className="space-y-1">
            <label className="text-sm font-medium">Fecha del evento</label>
            <Input
              type="date"
              value={form.fechaEvento}
              onChange={(e) =>
                setForm((f) => ({ ...f, fechaEvento: e.target.value }))
              }
            />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium">Hora</label>
            <Input
              type="time"
              value={form.horaEvento}
              onChange={(e) =>
                setForm((f) => ({ ...f, horaEvento: e.target.value }))
              }
            />
          </div>
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium">Descripción</label>
          <Input
            value={form.descripcion}
            onChange={(e) =>
              setForm((f) => ({ ...f, descripcion: e.target.value }))
            }
          />
        </div>
        <Button type="button" size="sm" onClick={() => void crear()}>
          Publicar comunicado
        </Button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {items.map((c) => (
          <div key={c.idComunicado} {...propsReferencia(c.idComunicado)}>
            <DocenteFeedCard
              title={c.titulo}
              fecha={c.fechaEvento}
              chips={[{ label: c.horaEvento?.slice(0, 5) ?? "Evento" }]}
            >
              {c.descripcion}
            </DocenteFeedCard>
          </div>
        ))}
        {!items.length ? (
          <p className="text-sm text-muted-foreground">Sin comunicados.</p>
        ) : null}
      </div>
    </div>
  );
}