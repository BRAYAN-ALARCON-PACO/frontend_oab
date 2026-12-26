"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { CheckCircle2 } from "lucide-react";

import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { LikertCaritas } from "@/features/estudiante/components/orientacion/likert-caritas";
import { codigoHttp, mensajeDesdeApi } from "@/lib/api-error";
import type { CatalogoOrientacion } from "@/schemas/orientacion-estudiante.schema";
import { orientacionEstudianteService } from "@/services/orientacion-estudiante.service";

function BarraProgreso({ porcentaje }: { porcentaje: number }) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-muted">
      <div
        className="h-full rounded-full bg-gradient-to-r from-celeste-400 to-marino-600 transition-all"
        style={{ width: `${Math.min(100, Math.max(0, porcentaje))}%` }}
      />
    </div>
  );
}

function todasPreguntasCatalogoRespondidas(
  catalogo: CatalogoOrientacion,
  respuestas: Map<number, number>,
): boolean {
  for (const test of catalogo.tests) {
    for (const dim of test.dimensiones) {
      for (const p of dim.preguntas) {
        if (!respuestas.has(p.idPregunta)) return false;
      }
    }
  }
  return catalogo.tests.length > 0;
}

function dimensionCompleta(
  dimension: CatalogoOrientacion["tests"][number]["dimensiones"][number],
  respuestas: Map<number, number>,
): boolean {
  const preguntas = dimension.preguntas;
  return (
    preguntas.length > 0 &&
    preguntas.every((p) => respuestas.has(p.idPregunta))
  );
}

export function OrientacionTestPanel() {
  const [catalogo, setCatalogo] = useState<CatalogoOrientacion | null>(null);
  const [respuestas, setRespuestas] = useState<Map<number, number>>(new Map());
  const [testIdx, setTestIdx] = useState(0);
  const [dimIdx, setDimIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [bateriaCompletada, setBateriaCompletada] = useState(false);
  const [finalizado, setFinalizado] = useState(false);
  const [puedeRepetir, setPuedeRepetir] = useState(false);
  const [confirmFinalizarOpen, setConfirmFinalizarOpen] = useState(false);

  const cargar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [cat, mis, estado] = await Promise.all([
        orientacionEstudianteService.catalogo(),
        orientacionEstudianteService.misRespuestas(),
        orientacionEstudianteService.estado(),
      ]);
      setCatalogo(cat);
      setPuedeRepetir(estado.puedeRepetir === true);
      if (estado.finalizado) {
        setFinalizado(true);
        setBateriaCompletada(true);
      } else if (estado.puedeRepetir) {
        setFinalizado(false);
        setBateriaCompletada(false);
      }
      const mapa = new Map<number, number>();
      for (const item of mis.items) {
        mapa.set(item.idPregunta, item.valor);
      }
      setRespuestas(mapa);
    } catch (err) {
      setError(mensajeDesdeApi(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void cargar();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [cargar]);

  const testActual = catalogo?.tests[testIdx];
  const dimensionActual = testActual?.dimensiones[dimIdx];

  const preguntasDimension = useMemo(
    () => dimensionActual?.preguntas ?? [],
    [dimensionActual],
  );

  const todasRespondidas = useMemo(
    () =>
      preguntasDimension.length > 0 &&
      preguntasDimension.every((p) => respuestas.has(p.idPregunta)),
    [preguntasDimension, respuestas],
  );

  const esUltimaDimensionDelTest = useMemo(() => {
    if (!testActual) return false;
    return dimIdx === testActual.dimensiones.length - 1;
  }, [testActual, dimIdx]);

  const progresoTest = useMemo(() => {
    if (!testActual) {
      return { completadas: 0, total: 0, porcentaje: 0 };
    }
    const total = testActual.dimensiones.length;
    let completadas = 0;
    for (const dim of testActual.dimensiones) {
      if (dimensionCompleta(dim, respuestas)) completadas += 1;
    }
    const porcentaje = total
      ? Math.round((completadas / total) * 1000) / 10
      : 0;
    return { completadas, total, porcentaje };
  }, [testActual, respuestas]);

  const setValor = (idPregunta: number, valor: number) => {
    setRespuestas((prev) => {
      const next = new Map(prev);
      next.set(idPregunta, valor);
      return next;
    });
    setMensaje(null);
  };

  const avanzar = useCallback(() => {
    if (!catalogo || !testActual) return;
    const dimsEnTest = testActual.dimensiones.length;
    if (dimIdx + 1 < dimsEnTest) {
      setDimIdx((d) => d + 1);
      return;
    }
    if (testIdx + 1 < catalogo.tests.length) {
      setTestIdx((t) => t + 1);
      setDimIdx(0);
      setMensaje(null);
      return;
    }
    setBateriaCompletada(true);
    setMensaje(null);
  }, [catalogo, testActual, dimIdx, testIdx]);

  const guardarDimensionActual = useCallback(async () => {
    if (!dimensionActual || !todasRespondidas) return false;
    setGuardando(true);
    setMensaje(null);
    setError(null);
    try {
      const items = preguntasDimension.map((p) => ({
        idPregunta: p.idPregunta,
        valor: respuestas.get(p.idPregunta)!,
      }));
      const actualizado = await orientacionEstudianteService.guardarRespuestas(
        items,
      );
      const mapa = new Map<number, number>();
      for (const item of actualizado.items) {
        mapa.set(item.idPregunta, item.valor);
      }
      setRespuestas(mapa);
      if (!esUltimaDimensionDelTest) {
        setMensaje("Respuestas guardadas.");
      }
      avanzar();
      setConfirmFinalizarOpen(false);
      return true;
    } catch (err) {
      setError(mensajeDesdeApi(err));
      return false;
    } finally {
      setGuardando(false);
    }
  }, [
    dimensionActual,
    todasRespondidas,
    preguntasDimension,
    respuestas,
    esUltimaDimensionDelTest,
    avanzar,
  ]);

  const retroceder = () => {
    if (!catalogo) return;
    setBateriaCompletada(false);
    if (dimIdx > 0) {
      setDimIdx((d) => d - 1);
      return;
    }
    if (testIdx > 0) {
      const prevTest = catalogo.tests[testIdx - 1];
      setTestIdx((t) => t - 1);
      setDimIdx(Math.max(0, prevTest.dimensiones.length - 1));
    }
  };

  if (loading && !catalogo) {
    return <Skeleton className="h-64 w-full" aria-busy="true" />;
  }

  if (error && !catalogo) {
    return <p className="text-sm text-muted-foreground">{error}</p>;
  }

  if (!catalogo?.tests.length) {
    return (
      <p className="text-sm text-muted-foreground">
        No hay tests de orientación disponibles.
      </p>
    );
  }

  const catalogoCompleto =
    catalogo != null &&
    todasPreguntasCatalogoRespondidas(catalogo, respuestas);

  const finalizarTest = async () => {
    if (!catalogo || !dimensionActual || !todasRespondidas) return;
    setGuardando(true);
    setError(null);
    setMensaje(null);
    try {
      const items = preguntasDimension.map((p) => ({
        idPregunta: p.idPregunta,
        valor: respuestas.get(p.idPregunta)!,
      }));
      const actualizado = await orientacionEstudianteService.guardarRespuestas(
        items,
      );
      const mapa = new Map<number, number>();
      for (const item of actualizado.items) {
        mapa.set(item.idPregunta, item.valor);
      }
      setRespuestas(mapa);
      if (!todasPreguntasCatalogoRespondidas(catalogo, mapa)) {
        setError(
          "Aún faltan preguntas por responder antes de finalizar el test.",
        );
        return;
      }
      await orientacionEstudianteService.finalizar();
      setFinalizado(true);
      setBateriaCompletada(true);
      setPuedeRepetir(false);
      setConfirmFinalizarOpen(false);
    } catch (err) {
      const code = codigoHttp(err);
      if (code === 409) {
        setFinalizado(true);
        setBateriaCompletada(true);
        setError(mensajeDesdeApi(err));
      } else {
        setError(mensajeDesdeApi(err));
      }
    } finally {
      setGuardando(false);
    }
  };

  if ((bateriaCompletada || finalizado) && !puedeRepetir) {
    return (
      <div className="glass-card space-y-5 rounded-2xl p-6 text-center sm:p-8">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-celeste-400/15 text-celeste-500">
          <CheckCircle2 className="size-8" aria-hidden />
        </div>
        <div>
          <h2 className="font-display text-xl font-semibold">
            {finalizado
              ? "Test finalizado"
              : "¡Cuestionario completado!"}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {finalizado
              ? "Tu informe está en revisión del psicólogo. Las respuestas ya no se pueden editar."
              : "Guardaste todas las secciones. Finaliza el test para enviar tu informe a revisión."}
          </p>
        </div>
        {error ? (
          <p className="text-sm text-muted-foreground">{error}</p>
        ) : null}
        <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Button asChild>
            <Link href="/estudiante/orientacion/resultados">Ver resultados</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/estudiante/orientacion">Volver al inicio</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (!testActual || !dimensionActual) {
    return (
      <p className="text-sm text-muted-foreground">
        Selección inválida. Vuelve al hub de orientación.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      {puedeRepetir ? (
        <p
          className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-foreground"
          role="status"
        >
          Tu informe fue devuelto. Puedes corregir tus respuestas y enviar el
          test de nuevo.
        </p>
      ) : null}
      <div className="glass-card space-y-3 rounded-2xl p-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-xs uppercase tracking-wider text-muted-foreground">
              Test {testIdx + 1} de {catalogo.tests.length}
            </p>
            <h2 className="font-display text-xl font-semibold">
              {testActual.nombre}
            </h2>
            <p className="text-sm text-muted-foreground">
              Dimensión {dimIdx + 1} de {testActual.dimensiones.length}:{" "}
              <span className="font-medium text-foreground">
                {dimensionActual.nombre}
              </span>
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={testIdx === 0 && dimIdx === 0}
            onClick={retroceder}
          >
            Anterior
          </Button>
        </div>
        <div>
          <div className="mb-1 flex justify-between text-xs text-muted-foreground">
            <span>Progreso del test</span>
            <span className="tabular-nums">{progresoTest.porcentaje}%</span>
          </div>
          <BarraProgreso porcentaje={progresoTest.porcentaje} />
          <p className="mt-1 text-xs text-muted-foreground">
            {progresoTest.completadas} de {progresoTest.total} dimensiones con
            todas las respuestas
          </p>
        </div>
      </div>

      <ul className="space-y-5">
        {preguntasDimension.map((pregunta, i) => (
          <li
            key={pregunta.idPregunta}
            className="glass-card rounded-xl p-4 sm:p-5"
          >
            <Label className="text-sm font-medium leading-snug sm:text-base">
              {i + 1}. {pregunta.enunciado}
            </Label>
            <LikertCaritas
              valorSeleccionado={respuestas.get(pregunta.idPregunta)}
              onSeleccionar={(valor) => setValor(pregunta.idPregunta, valor)}
              nombreAccesible={pregunta.enunciado}
            />
          </li>
        ))}
      </ul>

      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {mensaje ? (
        <p className="text-sm text-celeste-600 dark:text-celeste-300">
          {mensaje}
        </p>
      ) : null}

      <div className="flex justify-end">
        {esUltimaDimensionDelTest && catalogoCompleto ? (
          <Button
            type="button"
            disabled={!todasRespondidas || guardando}
            onClick={() => setConfirmFinalizarOpen(true)}
          >
            {puedeRepetir ? "Repetir test" : "Finalizar test"}
          </Button>
        ) : esUltimaDimensionDelTest && !catalogoCompleto ? (
          <Button
            type="button"
            disabled={!todasRespondidas || guardando}
            onClick={() => void guardarDimensionActual()}
          >
            {guardando ? "Guardando…" : "Guardar y continuar"}
          </Button>
        ) : (
          <Button
            type="button"
            disabled={!todasRespondidas || guardando}
            onClick={() => void guardarDimensionActual()}
          >
            {guardando ? "Guardando…" : "Guardar y continuar"}
          </Button>
        )}
      </div>

      <ConfirmDialog
        open={confirmFinalizarOpen}
        title={puedeRepetir ? "Repetir test" : "Finalizar test"}
        description={
          puedeRepetir
            ? "Se enviará un nuevo informe a revisión del psicólogo. El informe devuelto anterior se conservará en el historial."
            : "No podrás modificar tus respuestas después. Se enviará tu informe a revisión del psicólogo."
        }
        confirmLabel={puedeRepetir ? "Sí, enviar de nuevo" : "Sí, finalizar test"}
        loading={guardando}
        onConfirm={() => void finalizarTest()}
        onCancel={() => setConfirmFinalizarOpen(false)}
      />
    </div>
  );
}