"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Modal } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/skeleton";
import { mensajeDesdeApi } from "@/lib/api-error";
import { urlBackendArchivo } from "@/lib/url-backend-archivo";
import type { PermisoTutorEstudiante } from "@/schemas/tutor-permisos.schema";
import {
  imagenService,
  validarArchivoEvidencia,
} from "@/services/imagen.service";
import {
  AvisoReferenciaAusente,
  avisoReferenciaAusenteVisible,
  propsReferencia,
  ReferenciaDestacadaSuspense,
  useDestacarReferencia,
  useReferenciaDestacada,
} from "@/features/notificacion/lib/referencia-destacada";
import { tutorService } from "@/services/tutor.service";
import { cn } from "@/lib/utils";

const getIdPermiso = (p: PermisoTutorEstudiante) => p.idPermiso;

function etiquetaVinculacion(permiso: PermisoTutorEstudiante): string {
  if (permiso.vinculacion === "ESTUDIANTE") {
    return "Aplicado a este estudiante";
  }
  if (permiso.vinculacion === "TUTOR_UNICO") {
    return "Pendiente de registro en asistencia";
  }
  return "Sin asignar: el colegio lo vinculará al registrar asistencia con permiso cuando corresponda a este hijo";
}

function varianteEstado(
  estado: PermisoTutorEstudiante["estado"],
): "warning" | "success" | "muted" {
  if (estado === "PENDIENTE") return "warning";
  if (estado === "APROBADO") return "success";
  return "muted";
}

export function TutorPermisosPanel({ idEstudiante }: { idEstudiante: number }) {
  return (
    <ReferenciaDestacadaSuspense>
      <TutorPermisosPanelInner idEstudiante={idEstudiante} />
    </ReferenciaDestacadaSuspense>
  );
}

function TutorPermisosPanelInner({ idEstudiante }: { idEstudiante: number }) {
  const { ref, limpiar } = useReferenciaDestacada();
  const [items, setItems] = useState<PermisoTutorEstudiante[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [cancelarId, setCancelarId] = useState<number | null>(null);
  const [guardando, setGuardando] = useState(false);

  const [motivo, setMotivo] = useState("");
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");
  const [archivo, setArchivo] = useState<File | null>(null);
  const [urlEvidencia, setUrlEvidencia] = useState<string | null>(null);
  const [subiendo, setSubiendo] = useState(false);

  const cargar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await tutorService.permisosEstudiante(idEstudiante));
    } catch (err) {
      setError(mensajeDesdeApi(err));
    } finally {
      setLoading(false);
    }
  }, [idEstudiante]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void cargar();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [cargar]);

  const vistaPrevia = useMemo(
    () => (archivo ? URL.createObjectURL(archivo) : null),
    [archivo],
  );

  useEffect(() => {
    return () => {
      if (vistaPrevia) URL.revokeObjectURL(vistaPrevia);
    };
  }, [vistaPrevia]);

  const resetFormulario = () => {
    setMotivo("");
    setFechaInicio("");
    setFechaFin("");
    setArchivo(null);
    setUrlEvidencia(null);
  };

  const manejarArchivo = async (file: File | null) => {
    setArchivo(file);
    setUrlEvidencia(null);
    if (!file) return;
    const validacion = validarArchivoEvidencia(file);
    if (validacion) {
      toast.error(validacion);
      setArchivo(null);
      return;
    }
    setSubiendo(true);
    try {
      const respuesta = await imagenService.subirEvidencia(file);
      setUrlEvidencia(respuesta.urlEvidencia);
      toast.success("Evidencia cargada");
    } catch (err) {
      toast.error(mensajeDesdeApi(err));
      setArchivo(null);
    } finally {
      setSubiendo(false);
    }
  };

  const enviarSolicitud = async () => {
    if (!motivo.trim() || !fechaInicio || !fechaFin || !urlEvidencia) {
      toast.error("Complete motivo, fechas y evidencia.");
      return;
    }
    setGuardando(true);
    try {
      await tutorService.crearPermiso({
        motivo: motivo.trim(),
        fechaInicio,
        fechaFin,
        urlEvidencia,
      });
      toast.success("Solicitud enviada");
      setModalAbierto(false);
      resetFormulario();
      await cargar();
    } catch (err) {
      toast.error(mensajeDesdeApi(err));
    } finally {
      setGuardando(false);
    }
  };

  const confirmarCancelacion = async () => {
    if (cancelarId == null) return;
    setGuardando(true);
    try {
      await tutorService.cancelarPermiso(cancelarId);
      toast.success("Solicitud cancelada");
      setCancelarId(null);
      await cargar();
    } catch (err) {
      toast.error(mensajeDesdeApi(err));
    } finally {
      setGuardando(false);
    }
  };

  const cargado = !loading && error == null;
  useDestacarReferencia({
    ref,
    items,
    cargado,
    getId: getIdPermiso,
    limpiar,
  });
  const avisoAusente = avisoReferenciaAusenteVisible(
    ref,
    cargado,
    items,
    getIdPermiso,
  );

  if (loading && !items.length) {
    return (
      <div className="space-y-3" aria-busy="true">
        <Skeleton className="h-10 w-40" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="py-8 text-sm text-muted-foreground">{error}</CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <AvisoReferenciaAusente visible={avisoAusente} onDescartar={limpiar} />
      <Button type="button" onClick={() => setModalAbierto(true)}>
        Solicitar permiso
      </Button>

      {!items.length ? (
        <Card>
          <CardContent className="py-8 text-sm text-muted-foreground">
            No hay permisos vinculados a este estudiante en la gestión actual.
          </CardContent>
        </Card>
      ) : (
        <ul className="space-y-3">
          {items.map((permiso) => (
            <li key={permiso.idPermiso} {...propsReferencia(permiso.idPermiso)}>
              <Card
                className={cn(
                  permiso.vinculacion === "ESTUDIANTE" &&
                    "border-marino-600/30",
                )}
              >
                <CardHeader className="pb-2">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <CardTitle className="text-base font-semibold">
                      {permiso.motivo}
                    </CardTitle>
                    <Badge variant={varianteEstado(permiso.estado)}>
                      {permiso.estado}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {permiso.fechaInicio} — {permiso.fechaFin}
                  </p>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <p className="text-muted-foreground">
                    {etiquetaVinculacion(permiso)}
                  </p>
                  {permiso.fechasAsistencia.length ? (
                    <p>
                      <span className="text-muted-foreground">
                        Fechas justificadas:{" "}
                      </span>
                      {permiso.fechasAsistencia.join(", ")}
                    </p>
                  ) : null}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={urlBackendArchivo(permiso.urlEvidencia)}
                    alt="Evidencia"
                    className="max-h-40 rounded-lg border border-border object-contain"
                  />
                  {permiso.esPropio && permiso.estado === "PENDIENTE" ? (
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => setCancelarId(permiso.idPermiso)}
                    >
                      Cancelar solicitud
                    </Button>
                  ) : null}
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <Modal
        open={modalAbierto}
        onClose={() => {
          setModalAbierto(false);
          resetFormulario();
        }}
        title="Solicitar permiso"
        wide
      >
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="permiso-motivo">Motivo</Label>
            <textarea
              id="permiso-motivo"
              className="min-h-[88px] w-full rounded-xl border border-border bg-card px-3 py-2 text-sm"
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="permiso-ini">Desde</Label>
              <Input
                id="permiso-ini"
                type="date"
                value={fechaInicio}
                onChange={(e) => setFechaInicio(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="permiso-fin">Hasta</Label>
              <Input
                id="permiso-fin"
                type="date"
                value={fechaFin}
                onChange={(e) => setFechaFin(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="permiso-evidencia">Evidencia (imagen)</Label>
            <Input
              id="permiso-evidencia"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              disabled={subiendo}
              onChange={(e) => void manejarArchivo(e.target.files?.[0] ?? null)}
            />
            {vistaPrevia ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={vistaPrevia}
                alt="Vista previa"
                className="mt-2 max-h-48 rounded-lg border border-border object-contain"
              />
            ) : null}
            {urlEvidencia ? (
              <p className="text-xs text-muted-foreground">
                Archivo listo para enviar.
              </p>
            ) : null}
          </div>
          <Button
            type="button"
            disabled={guardando || subiendo}
            onClick={() => void enviarSolicitud()}
          >
            {guardando ? "Enviando…" : "Enviar solicitud"}
          </Button>
        </div>
      </Modal>

      <ConfirmDialog
        open={cancelarId != null}
        title="Cancelar solicitud"
        description="¿Desea cancelar esta solicitud de permiso? Esta acción no se puede deshacer."
        confirmLabel="Cancelar solicitud"
        loading={guardando}
        onConfirm={() => void confirmarCancelacion()}
        onCancel={() => setCancelarId(null)}
      />
    </div>
  );
}