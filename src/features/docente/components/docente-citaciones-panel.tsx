"use client";

import { useCargarDatos } from "@/hooks/use-cargar-datos";
import { useCallback, useMemo, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ItemLista, ListaTarjetas } from "@/components/shared/lista-tarjetas";
import { DocenteEstudianteMateriaSelect } from "@/features/docente/components/docente-estudiante-materia-select";
import { DocenteMateriaSelect } from "@/features/docente/components/docente-materia-context-select";
import { DocenteSectionHeader } from "@/features/docente/components/ui/docente-section-header";
import { mensajeDesdeApi } from "@/lib/api-error";
import {
  crearCitacionDocente,
  fetchCitacionesDocente,
} from "@/services/docente.service";
import { useAuthStore } from "@/stores/auth.store";
import { useDocenteStore } from "@/stores/docente.store";
import toast from "react-hot-toast";

import {
  AvisoReferenciaAusente,
  avisoReferenciaAusenteVisible,
  ReferenciaDestacadaSuspense,
  useReferenciaDestacada,
} from "@/features/notificacion/lib/referencia-destacada";

type CitacionItem = Awaited<ReturnType<typeof fetchCitacionesDocente>>[number];
const getIdCitacion = (c: CitacionItem) => c.idCitacion;

export function DocenteCitacionesPanel() {
  return (
    <ReferenciaDestacadaSuspense>
      <DocenteCitacionesPanelInner />
    </ReferenciaDestacadaSuspense>
  );
}

function DocenteCitacionesPanelInner() {
  const { ref, limpiar } = useReferenciaDestacada();
  const usuario = useAuthStore((s) => s.usuario);
  const gestion = useDocenteStore((s) => s.gestion);
  const curso = useDocenteStore((s) => s.curso);
  const [idMateria, setIdMateria] = useState<number | null>(
    useDocenteStore.getState().idMateria,
  );
  const [items, setItems] = useState<CitacionItem[]>([]);
  const [listo, setListo] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [idInscripcion, setIdInscripcion] = useState<number | null>(null);
  const hoy = new Date().toISOString().slice(0, 10);
  const [form, setForm] = useState({
    objetivo: "",
    motivo: "",
    fechaEmision: hoy,
    fechaCita: hoy,
  });

  const cargar = useCallback(async () => {
    if (!usuario) return;
    setListo(false);
    try {
      setItems(await fetchCitacionesDocente(usuario.idUsuario));
    } catch (e) {
      toast.error(mensajeDesdeApi(e));
    } finally {
      setListo(true);
    }
  }, [usuario]);

  useCargarDatos(cargar, [cargar]);

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return items;
    return items.filter((c) => {
      const u = c.inscripcion?.estudiante?.usuario;
      const nombre = u
        ? [u.paterno, u.materno, u.nombre].filter(Boolean).join(" ")
        : "";
      return nombre.toLowerCase().includes(q) || c.objetivo.toLowerCase().includes(q);
    });
  }, [items, busqueda]);

  const cargado = listo && usuario != null;
  const avisoAusente = avisoReferenciaAusenteVisible(
    ref,
    cargado,
    items,
    getIdCitacion,
  );

  const crear = async () => {
    if (idInscripcion == null) {
      toast.error("Elige un estudiante");
      return;
    }
    try {
      await crearCitacionDocente({ ...form, idInscripcion });
      toast.success("Citación registrada");
      setForm({ objetivo: "", motivo: "", fechaEmision: hoy, fechaCita: hoy });
      setIdInscripcion(null);
      void cargar();
    } catch (e) {
      toast.error(mensajeDesdeApi(e));
    }
  };

  return (
    <div className="space-y-6">
      <AvisoReferenciaAusente visible={avisoAusente} onDescartar={limpiar} />
      <DocenteSectionHeader title="Citaciones" subtitle="Seguimiento con tutores" />
      <Input
        placeholder="Buscar estudiante u objetivo…"
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
        className="max-w-sm"
      />
      <div className="glass-card space-y-4 rounded-2xl border p-4">
        <p className="text-sm font-medium">Nueva citación</p>
        <DocenteMateriaSelect value={idMateria} onChange={setIdMateria} />
        <DocenteEstudianteMateriaSelect
          idMateria={idMateria}
          gestion={gestion ?? undefined}
          curso={curso}
          valueMode="inscripcion"
          value={idInscripcion}
          onChange={setIdInscripcion}
        />
        <Campo label="Objetivo de la cita">
          <Input
            value={form.objetivo}
            onChange={(e) => setForm((f) => ({ ...f, objetivo: e.target.value }))}
          />
        </Campo>
        <Campo label="Motivo">
          <Input
            value={form.motivo}
            onChange={(e) => setForm((f) => ({ ...f, motivo: e.target.value }))}
          />
        </Campo>
        <div className="flex flex-wrap gap-3">
          <Campo label="Fecha emisión">
            <Input
              type="date"
              className="max-w-[160px]"
              value={form.fechaEmision}
              onChange={(e) =>
                setForm((f) => ({ ...f, fechaEmision: e.target.value }))
              }
            />
          </Campo>
          <Campo label="Fecha de la cita">
            <Input
              type="date"
              className="max-w-[160px]"
              value={form.fechaCita}
              onChange={(e) =>
                setForm((f) => ({ ...f, fechaCita: e.target.value }))
              }
            />
          </Campo>
        </div>
        <Button type="button" size="sm" onClick={() => void crear()}>
          Registrar citación
        </Button>
      </div>
      <ListaTarjetas
        items={filtrados}
        claveDe={(c) => c.idCitacion}
        fechaDe={(c) => c.fechaCita}
        referenciaId={ref}
        referenciaGetId={getIdCitacion}
        referenciaCargado={cargado}
        onReferenciaLimpiar={limpiar}
        cargando={!!usuario && !listo}
        vacio={{
          titulo: "Sin citaciones",
          descripcion: "No hay citaciones que coincidan con la búsqueda.",
        }}
        renderItem={(c) => {
          const u = c.inscripcion?.estudiante?.usuario;
          const estudiante = u
            ? [u.paterno, u.materno, u.nombre].filter(Boolean).join(" ")
            : "Estudiante";
          const cursoLbl = c.inscripcion?.paralelo
            ? `${c.inscripcion.paralelo.grado?.nombre ?? ""} ${c.inscripcion.paralelo.nombre}`.trim()
            : null;
          return (
            <ItemLista
              titulo={estudiante}
              descripcion={c.objetivo}
              fecha={c.fechaCita}
              estado={{ tipo: "citacion", valor: c.estado }}
              meta={cursoLbl ? <span>{cursoLbl}</span> : undefined}
              destacado={c.idCitacion}
            >
              {c.motivo}
            </ItemLista>
          );
        }}
      />
    </div>
  );
}

function Campo({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-1">
      <label className="text-sm font-medium">{label}</label>
      {children}
    </div>
  );
}