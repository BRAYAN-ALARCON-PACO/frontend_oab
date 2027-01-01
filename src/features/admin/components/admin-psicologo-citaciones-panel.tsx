"use client";

import { useCallback, useMemo, useState } from "react";
import { useCargarDatos } from "@/hooks/use-cargar-datos";
import { avisos } from "@/lib/avisos";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ItemLista, ListaTarjetas } from "@/components/shared/lista-tarjetas";
import { DocenteSectionHeader } from "@/features/docente/components/ui/docente-section-header";
import { mensajeDesdeApi } from "@/lib/api-error";
import {
  crearCitacionOrientacionAdmin,
  fetchAdminOrientacionCitaciones,
  fetchAdminOrientacionPanel,
} from "@/services/admin.service";
import { useAdminStore } from "@/stores/admin.store";
import {
  AvisoReferenciaAusente,
  avisoReferenciaAusenteVisible,
  ReferenciaDestacadaSuspense,
  useReferenciaDestacada,
} from "@/features/notificacion/lib/referencia-destacada";

const selectClass =
  "w-full rounded-lg border border-border bg-background px-2 py-1.5 text-sm text-foreground";

type CitacionOrientacion = Awaited<
  ReturnType<typeof fetchAdminOrientacionCitaciones>
>["citaciones"][number];
const getIdCitacion = (c: CitacionOrientacion) => c.idCitacion;

export function AdminPsicologoCitacionesPanel() {
  return (
    <ReferenciaDestacadaSuspense>
      <AdminPsicologoCitacionesPanelInner />
    </ReferenciaDestacadaSuspense>
  );
}

function AdminPsicologoCitacionesPanelInner() {
  const { ref, limpiar } = useReferenciaDestacada();
  const gestion = useAdminStore((s) => s.gestion);
  const [listo, setListo] = useState(false);
  const hoy = new Date().toISOString().slice(0, 10);
  const [estudiantes, setEstudiantes] = useState<
    Array<{ idInscripcion: number; nombre: string; paralelo: string }>
  >([]);
  const [citaciones, setCitaciones] = useState<
    Awaited<ReturnType<typeof fetchAdminOrientacionCitaciones>>["citaciones"]
  >([]);
  const [busqueda, setBusqueda] = useState("");
  const [idInscripcion, setIdInscripcion] = useState<string>("");
  const [form, setForm] = useState({
    objetivo: "",
    motivo: "",
    fechaEmision: hoy,
    fechaCita: hoy,
  });

  const cargar = useCallback(async () => {
    setListo(false);
    try {
      const [panel, lista] = await Promise.all([
        fetchAdminOrientacionPanel(gestion ?? undefined),
        fetchAdminOrientacionCitaciones(gestion ?? undefined),
      ]);
      setEstudiantes(
        panel.estudiantes.map((e) => ({
          idInscripcion: e.idInscripcion,
          nombre: e.nombre,
          paralelo: e.paralelo,
        })),
      );
      setCitaciones(lista.citaciones);
    } catch (e) {
      avisos.error(mensajeDesdeApi(e));
    } finally {
      setListo(true);
    }
  }, [gestion]);

  useCargarDatos(cargar, [cargar]);

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return citaciones;
    return citaciones.filter(
      (c) =>
        c.nombreEstudiante.toLowerCase().includes(q) ||
        c.objetivo.toLowerCase().includes(q),
    );
  }, [citaciones, busqueda]);

  const cargado = listo;
  const avisoAusente = avisoReferenciaAusenteVisible(
    ref,
    cargado,
    citaciones,
    getIdCitacion,
  );

  const crear = async () => {
    const id = Number(idInscripcion);
    if (!idInscripcion || Number.isNaN(id)) {
      avisos.error("Elige un estudiante de sexto");
      return;
    }
    try {
      await crearCitacionOrientacionAdmin({
        ...form,
        idInscripcion: id,
      });
      avisos.exito("Citación programada");
      setForm({ objetivo: "", motivo: "", fechaEmision: hoy, fechaCita: hoy });
      setIdInscripcion("");
      void cargar();
    } catch (e) {
      avisos.error(mensajeDesdeApi(e));
    }
  };

  return (
    <div className="space-y-6">
      <AvisoReferenciaAusente visible={avisoAusente} onDescartar={limpiar} />
      <DocenteSectionHeader
        title="Citaciones — 6.º secundaria"
        subtitle="Agenda citas con tutores para estudiantes de sexto en la gestión activa."
      />

      <div className="glass-card space-y-4 rounded-2xl border p-4">
        <p className="text-sm font-medium">Nueva citación</p>
        <select
          className={selectClass}
          value={idInscripcion}
          onChange={(e) => setIdInscripcion(e.target.value)}
        >
          <option value="">Elige un estudiante</option>
          {estudiantes.map((e) => (
            <option key={e.idInscripcion} value={String(e.idInscripcion)}>
              {e.nombre} (paralelo {e.paralelo})
            </option>
          ))}
        </select>
        <Input
          placeholder="Objetivo de la cita"
          value={form.objetivo}
          onChange={(ev) => setForm((f) => ({ ...f, objetivo: ev.target.value }))}
        />
        <Input
          placeholder="Motivo"
          value={form.motivo}
          onChange={(ev) => setForm((f) => ({ ...f, motivo: ev.target.value }))}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-xs text-muted-foreground">
            Fecha emisión
            <Input
              type="date"
              className="mt-1"
              value={form.fechaEmision}
              onChange={(ev) =>
                setForm((f) => ({ ...f, fechaEmision: ev.target.value }))
              }
            />
          </label>
          <label className="text-xs text-muted-foreground">
            Fecha de la cita
            <Input
              type="date"
              className="mt-1"
              value={form.fechaCita}
              onChange={(ev) =>
                setForm((f) => ({ ...f, fechaCita: ev.target.value }))
              }
            />
          </label>
        </div>
        <Button type="button" onClick={() => void crear()}>
          Registrar citación
        </Button>
      </div>

      <Input
        placeholder="Buscar en historial…"
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
        className="max-w-sm"
      />

      <ListaTarjetas
        items={filtrados}
        claveDe={getIdCitacion}
        fechaDe={(c) => c.fechaCita}
        referenciaId={ref}
        referenciaGetId={getIdCitacion}
        referenciaCargado={cargado}
        onReferenciaLimpiar={limpiar}
        cargando={!listo}
        vacio={{
          titulo: "Sin citaciones",
          descripcion:
            "No hay citaciones registradas para sexto de secundaria en esta gestión.",
        }}
        renderItem={(c) => (
          <ItemLista
            titulo={c.nombreEstudiante}
            descripcion={c.objetivo}
            fecha={c.fechaCita}
            estado={{ tipo: "citacion", valor: c.estado }}
            meta={
              <div className="flex flex-wrap items-center gap-1.5">
                <span>Paralelo {c.paralelo}</span>
                <Badge variant="muted">Orientación</Badge>
              </div>
            }
            destacado={c.idCitacion}
          >
            <p className="text-xs text-muted-foreground">
              Motivo: {c.motivo}
              <br />
              Emitida {c.fechaEmision}
              {c.docenteCitador ? ` · canal docente: ${c.docenteCitador}` : ""}
            </p>
          </ItemLista>
        )}
      />
    </div>
  );
}