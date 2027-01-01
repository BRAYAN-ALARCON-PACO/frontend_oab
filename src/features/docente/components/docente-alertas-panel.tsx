"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useCargarDatos } from "@/hooks/use-cargar-datos";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";

import { Aviso } from "@/components/shared/aviso";
import { Campo } from "@/components/shared/campo";
import { FormActions } from "@/components/shared/form-actions";
import { SelectCampo } from "@/components/shared/select-campo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { enfocarPrimerInvalido } from "@/lib/foco-formulario";
import { useEnvio } from "@/hooks/use-envio";
import {
  crearAlertaDocenteFormSchema,
  type CrearAlertaDocenteFormValues,
} from "@/schemas/docente-alerta-form.schema";
import { ItemLista, ListaTarjetas } from "@/components/shared/lista-tarjetas";
import { DocenteEstudianteMateriaSelect } from "@/features/docente/components/docente-estudiante-materia-select";
import { DocenteMateriaSelect } from "@/features/docente/components/docente-materia-context-select";
import { FiltroCursoDocente } from "@/features/docente/components/filtro-curso-docente";
import { DocenteSectionHeader } from "@/features/docente/components/ui/docente-section-header";
import { useContextoDocente } from "@/hooks/use-contexto-docente";
import { useEstudiantesMateriaDocente } from "@/features/docente/hooks/use-estudiantes-materia-docente";
import { mensajeDesdeApi } from "@/lib/api-error";
import type { docenteAlertasMateriaSchema } from "@/schemas/docente-panel.schema";
import {
  crearAlertaDocente,
  fetchAlertasMateriaDocente,
} from "@/services/docente.service";
import { useDocenteStore } from "@/stores/docente.store";
import type { z } from "zod";
import { avisos } from "@/lib/avisos";

import {
  AvisoReferenciaAusente,
  avisoReferenciaAusenteVisible,
  ReferenciaDestacadaSuspense,
  useReferenciaDestacada,
} from "@/features/notificacion/lib/referencia-destacada";

type AlertaItem = z.infer<typeof docenteAlertasMateriaSchema>["items"][number];
const getIdAlerta = (a: AlertaItem) => a.idAlerta;

export function DocenteAlertasPanel() {
  return (
    <ReferenciaDestacadaSuspense>
      <DocenteAlertasPanelInner />
    </ReferenciaDestacadaSuspense>
  );
}

function DocenteAlertasPanelInner() {
  useContextoDocente();
  const { ref, limpiar } = useReferenciaDestacada();
  const gestion = useDocenteStore((s) => s.gestion);
  const curso = useDocenteStore((s) => s.curso);
  const setCurso = useDocenteStore((s) => s.setCurso);
  const [idMateria, setIdMateria] = useState<number | null>(
    useDocenteStore.getState().idMateria,
  );
  const [items, setItems] = useState<AlertaItem[]>([]);
  const [listo, setListo] = useState(false);
  const [idInscripcion, setIdInscripcion] = useState<number | null>(null);
  useEffect(() => {
    const t = window.setTimeout(() => setCurso(null), 0);
    return () => window.clearTimeout(t);
  }, [setCurso]);

  const hoy = new Date().toISOString().slice(0, 10);
  const form = useForm<CrearAlertaDocenteFormValues>({
    resolver: zodResolver(crearAlertaDocenteFormSchema),
    defaultValues: {
      idInscripcion: 0,
      motivo: "",
      nivel: 2,
      fecha: hoy,
    },
  });

  useEffect(() => {
    form.setValue("idInscripcion", idInscripcion ?? 0, { shouldValidate: true });
  }, [form, idInscripcion]);
  const { estudiantes } = useEstudiantesMateriaDocente(
    idMateria,
    gestion ?? undefined,
    curso,
  );

  const nombrePorInscripcion = useMemo(() => {
    const map = new Map<number, string>();
    for (const e of estudiantes) {
      map.set(e.idInscripcion, e.nombre);
    }
    return map;
  }, [estudiantes]);

  const cargar = useCallback(async () => {
    if (idMateria == null) return;
    setListo(false);
    try {
      const data = await fetchAlertasMateriaDocente(idMateria, {
        gestion: gestion ?? undefined,
        idGrado: curso?.idGrado,
        idParalelo: curso?.idParalelo,
      });
      setItems(data.items);
    } catch (e) {
      avisos.error(mensajeDesdeApi(e));
    } finally {
      setListo(true);
    }
  }, [curso, gestion, idMateria]);

  useCargarDatos(cargar, [cargar]);

  const cargado = listo && idMateria != null;
  const avisoAusente = avisoReferenciaAusenteVisible(
    ref,
    cargado,
    items,
    getIdAlerta,
  );

  const registrarAlerta = async (values: CrearAlertaDocenteFormValues) => {
    await crearAlertaDocente(values);
    avisos.exito("Alerta registrada");
    form.reset({
      idInscripcion: 0,
      motivo: "",
      nivel: 2,
      fecha: hoy,
    });
    setIdInscripcion(null);
    void cargar();
  };

  const { enviar, enviando, error, limpiarError } = useEnvio(registrarAlerta);

  const onSubmit = form.handleSubmit(
    async (values) => {
      limpiarError();
      try {
        await enviar(values);
      } catch {
        /* Aviso */
      }
    },
    (errors) => enfocarPrimerInvalido(errors, form.setFocus),
  );

  return (
    <div className="space-y-6">
      <AvisoReferenciaAusente visible={avisoAusente} onDescartar={limpiar} />
      <DocenteSectionHeader
        title="Alertas"
        subtitle="Seguimiento académico activo"
        filtros={<FiltroCursoDocente permitirTodos />}
      />
      <DocenteMateriaSelect value={idMateria} onChange={setIdMateria} />
      <form
        onSubmit={onSubmit}
        noValidate
        className="glass-card space-y-4 rounded-2xl border p-4"
      >
        <p className="text-sm font-medium">Nueva alerta</p>
        {error ? <Aviso variante="error" descripcion={error} /> : null}
        <Campo
          etiqueta="Estudiante"
          requerido
          error={form.formState.errors.idInscripcion?.message}
        >
          <DocenteEstudianteMateriaSelect
            idMateria={idMateria}
            gestion={gestion ?? undefined}
            curso={curso}
            valueMode="inscripcion"
            value={idInscripcion}
            onChange={setIdInscripcion}
          />
        </Campo>
        <Campo etiqueta="Nivel (1–4)" requerido error={form.formState.errors.nivel?.message}>
          <SelectCampo
            options={[1, 2, 3, 4].map((n) => ({
              value: String(n),
              label: `Nivel ${n}`,
            }))}
            {...form.register("nivel", { valueAsNumber: true })}
          />
        </Campo>
        <Campo etiqueta="Motivo" requerido error={form.formState.errors.motivo?.message}>
          <Input {...form.register("motivo")} />
        </Campo>
        <Campo etiqueta="Fecha" requerido error={form.formState.errors.fecha?.message}>
          <Input type="date" className="max-w-xs" {...form.register("fecha")} />
        </Campo>
        <FormActions
          principal={
            <Button type="submit" size="sm" loading={enviando} loadingText="Registrando…">
              Registrar alerta
            </Button>
          }
        />
      </form>
      <ListaTarjetas
        items={items}
        claveDe={(a) => a.idAlerta}
        fechaDe={(a) => a.fecha}
        referenciaId={ref}
        referenciaGetId={getIdAlerta}
        referenciaCargado={cargado}
        onReferenciaLimpiar={limpiar}
        cargando={idMateria != null && !listo}
        vacio={{
          titulo: "Sin alertas activas",
          descripcion: "No hay alertas registradas para esta materia y filtros.",
        }}
        renderItem={(a) => (
          <ItemLista
            titulo={
              nombrePorInscripcion.get(a.idInscripcion) ??
              `Inscripción ${a.idInscripcion}`
            }
            descripcion={a.motivo}
            fecha={a.fecha}
            estado={{ tipo: "alerta", valor: a.nivel }}
            destacado={a.idAlerta}
          />
        )}
      />
    </div>
  );
}