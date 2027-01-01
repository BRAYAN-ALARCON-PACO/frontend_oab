"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useCargarDatos } from "@/hooks/use-cargar-datos";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";

import { Aviso } from "@/components/shared/aviso";
import { Campo } from "@/components/shared/campo";
import { FormActions } from "@/components/shared/form-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { enfocarPrimerInvalido } from "@/lib/foco-formulario";
import { useEnvio } from "@/hooks/use-envio";
import {
  crearCitacionDocenteFormSchema,
  type CrearCitacionDocenteFormValues,
} from "@/schemas/docente-citacion-form.schema";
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
import { avisos } from "@/lib/avisos";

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

  const form = useForm<CrearCitacionDocenteFormValues>({
    resolver: zodResolver(crearCitacionDocenteFormSchema),
    defaultValues: {
      idInscripcion: 0,
      objetivo: "",
      motivo: "",
      fechaEmision: hoy,
      fechaCita: hoy,
    },
  });

  useEffect(() => {
    form.setValue("idInscripcion", idInscripcion ?? 0, { shouldValidate: true });
  }, [form, idInscripcion]);

  const cargar = useCallback(async () => {
    if (!usuario) return;
    setListo(false);
    try {
      setItems(await fetchCitacionesDocente(usuario.idUsuario));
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

  const registrarCitacion = async (values: CrearCitacionDocenteFormValues) => {
    await crearCitacionDocente(values);
    avisos.exito("Citación registrada");
    form.reset({
      idInscripcion: 0,
      objetivo: "",
      motivo: "",
      fechaEmision: hoy,
      fechaCita: hoy,
    });
    setIdInscripcion(null);
    void cargar();
  };

  const { enviar, enviando, error, limpiarError } = useEnvio(registrarCitacion);

  const onSubmit = form.handleSubmit(
    async (values) => {
      limpiarError();
      try {
        await enviar(values);
      } catch {
        /* Aviso abajo */
      }
    },
    (errors) => enfocarPrimerInvalido(errors, form.setFocus),
  );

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
      <form
        onSubmit={onSubmit}
        noValidate
        className="glass-card space-y-4 rounded-2xl border p-4"
      >
        <p className="text-sm font-medium">Nueva citación</p>
        {error ? <Aviso variante="error" descripcion={error} /> : null}
        <DocenteMateriaSelect value={idMateria} onChange={setIdMateria} />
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
        <Campo etiqueta="Objetivo de la cita" requerido error={form.formState.errors.objetivo?.message}>
          <Input {...form.register("objetivo")} />
        </Campo>
        <Campo etiqueta="Motivo" requerido error={form.formState.errors.motivo?.message}>
          <Input {...form.register("motivo")} />
        </Campo>
        <div className="flex flex-wrap gap-3">
          <Campo etiqueta="Fecha emisión" requerido error={form.formState.errors.fechaEmision?.message}>
            <Input type="date" className="max-w-[160px]" {...form.register("fechaEmision")} />
          </Campo>
          <Campo etiqueta="Fecha de la cita" requerido error={form.formState.errors.fechaCita?.message}>
            <Input type="date" className="max-w-[160px]" {...form.register("fechaCita")} />
          </Campo>
        </div>
        <FormActions
          principal={
            <Button type="submit" size="sm" loading={enviando} loadingText="Registrando…">
              Registrar citación
            </Button>
          }
        />
      </form>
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