"use client";

import { useCargarDatos } from "@/hooks/use-cargar-datos";
import { useCallback, useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ItemLista, ListaTarjetas } from "@/components/shared/lista-tarjetas";
import { DocenteEstudianteMateriaSelect } from "@/features/docente/components/docente-estudiante-materia-select";
import { DocenteMateriaSelect } from "@/features/docente/components/docente-materia-context-select";
import { FiltroCursoDocente } from "@/features/docente/components/filtro-curso-docente";
import { DocenteSectionHeader } from "@/features/docente/components/ui/docente-section-header";
import { useContextoDocente } from "@/hooks/use-contexto-docente";
import { mensajeDesdeApi } from "@/lib/api-error";
import {
  crearObservacionDocente,
  fetchObservacionesDocente,
} from "@/services/docente.service";
import { useAuthStore } from "@/stores/auth.store";
import { useDocenteStore } from "@/stores/docente.store";
import { avisos } from "@/lib/avisos";

function nombreEstudiante(obs: {
  estudiante?: { usuario?: { nombre: string; paterno: string; materno?: string } };
}) {
  const u = obs.estudiante?.usuario;
  if (!u) return "Estudiante";
  return [u.paterno, u.materno, u.nombre].filter(Boolean).join(" ");
}

function badgeTipoObs(tipo: string) {
  const variant =
    tipo === "GRAVE" ? "warning" : tipo === "FELICITACION" ? "success" : "muted";
  return <Badge variant={variant}>{tipo}</Badge>;
}

export function DocenteObservacionesPanel() {
  useContextoDocente();
  const usuario = useAuthStore((s) => s.usuario);
  const gestion = useDocenteStore((s) => s.gestion);
  const curso = useDocenteStore((s) => s.curso);
  const [idMateria, setIdMateria] = useState<number | null>(
    useDocenteStore.getState().idMateria,
  );
  const [items, setItems] = useState<Awaited<ReturnType<typeof fetchObservacionesDocente>>>([]);
  const [listo, setListo] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [idEstudiante, setIdEstudiante] = useState<number | null>(null);
  const [form, setForm] = useState({
    motivo: "",
    descripcion: "",
    tipo: "FELICITACION",
    fecha: new Date().toISOString().slice(0, 10),
  });

  const cargar = useCallback(async () => {
    if (!usuario) return;
    setListo(false);
    try {
      setItems(await fetchObservacionesDocente(usuario.idUsuario));
    } catch (e) {
      avisos.error(mensajeDesdeApi(e));
    } finally {
      setListo(true);
    }
  }, [usuario]);

  useCargarDatos(cargar, [cargar]);

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return items;
    return items.filter((o) => nombreEstudiante(o).toLowerCase().includes(q));
  }, [items, busqueda]);

  const crear = async () => {
    if (idMateria == null || idEstudiante == null) {
      avisos.error("Elige materia y estudiante");
      return;
    }
    try {
      await crearObservacionDocente({
        ...form,
        idUsuarioEstudiante: idEstudiante,
        idMateria,
      });
      avisos.exito("Observación registrada");
      setForm((f) => ({ ...f, motivo: "", descripcion: "" }));
      setIdEstudiante(null);
      void cargar();
    } catch (e) {
      avisos.error(mensajeDesdeApi(e));
    }
  };

  return (
    <div className="space-y-6">
      <DocenteSectionHeader
        title="Observaciones"
        subtitle="Reconocimientos y seguimiento conductual"
        filtros={<FiltroCursoDocente />}
      />
      <Input
        placeholder="Buscar por estudiante…"
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
        className="max-w-sm"
      />
      <div className="glass-card space-y-4 rounded-2xl border p-4">
        <p className="text-sm font-medium">Nueva observación</p>
        <DocenteMateriaSelect value={idMateria} onChange={setIdMateria} />
        <DocenteEstudianteMateriaSelect
          idMateria={idMateria}
          gestion={gestion ?? undefined}
          curso={curso}
          valueMode="usuario"
          value={idEstudiante}
          onChange={setIdEstudiante}
        />
        <div className="space-y-1">
          <label className="text-sm font-medium">Motivo</label>
          <Input
            placeholder="Resumen breve"
            value={form.motivo}
            onChange={(e) => setForm((f) => ({ ...f, motivo: e.target.value }))}
          />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium">Descripción</label>
          <Input
            placeholder="Detalle de la observación"
            value={form.descripcion}
            onChange={(e) =>
              setForm((f) => ({ ...f, descripcion: e.target.value }))
            }
          />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium">Tipo</label>
          <select
            className="w-full max-w-md rounded-lg border bg-background px-2 py-1.5 text-sm"
            value={form.tipo}
            onChange={(e) => setForm((f) => ({ ...f, tipo: e.target.value }))}
          >
            <option value="FELICITACION">Felicitación</option>
            <option value="LEVE">Leve</option>
            <option value="GRAVE">Grave</option>
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium">Fecha</label>
          <Input
            type="date"
            value={form.fecha}
            onChange={(e) => setForm((f) => ({ ...f, fecha: e.target.value }))}
            className="max-w-xs"
          />
        </div>
        <Button type="button" size="sm" onClick={() => void crear()}>
          Guardar
        </Button>
      </div>
      <ListaTarjetas
        items={filtrados}
        claveDe={(o) => o.idObservacion}
        fechaDe={(o) => o.fecha}
        cargando={!!usuario && !listo}
        vacio={{
          titulo: "Sin observaciones",
          descripcion: "No hay observaciones que coincidan con la búsqueda.",
        }}
        renderItem={(o) => (
          <ItemLista
            titulo={nombreEstudiante(o)}
            descripcion={o.motivo}
            fecha={o.fecha}
            meta={<MetaObservacion tipo={o.tipo} materia={o.materia?.nombre} />}
          >
            {o.descripcion}
          </ItemLista>
        )}
      />
    </div>
  );
}

function MetaObservacion({ tipo, materia }: { tipo: string; materia?: string }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {badgeTipoObs(tipo)}
      {materia ? <span>{materia}</span> : null}
    </div>
  );
}