"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { avisos } from "@/lib/avisos";

import { Aviso } from "@/components/shared/aviso";
import { Campo } from "@/components/shared/campo";
import { FormActions } from "@/components/shared/form-actions";
import { Button } from "@/components/ui/button";
import { ItemLista, ListaTarjetas } from "@/components/shared/lista-tarjetas";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Textarea } from "@/components/ui/textarea";
import { enfocarPrimerInvalido } from "@/lib/foco-formulario";
import { useEnvio } from "@/hooks/use-envio";
import {
  crearPermisoTutorFormSchema,
  type CrearPermisoTutorFormValues,
} from "@/schemas/tutor-permisos.schema";
import { useModalConCambios } from "@/hooks/use-modal-con-cambios";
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
  ReferenciaDestacadaSuspense,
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

  const [archivo, setArchivo] = useState<File | null>(null);
  const [subiendo, setSubiendo] = useState(false);
  const [errorForm, setErrorForm] = useState<string | null>(null);

  const permisoForm = useForm<CrearPermisoTutorFormValues>({
    resolver: zodResolver(crearPermisoTutorFormSchema),
    defaultValues: {
      motivo: "",
      fechaInicio: "",
      fechaFin: "",
      urlEvidencia: "",
    },
  });

  const { confirmarCierre } = useModalConCambios(permisoForm);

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
    permisoForm.reset({
      motivo: "",
      fechaInicio: "",
      fechaFin: "",
      urlEvidencia: "",
    });
    setArchivo(null);
    setErrorForm(null);
  };

  const manejarArchivo = async (file: File | null) => {
    setArchivo(file);
    if (!file) return;
    const validacion = validarArchivoEvidencia(file);
    if (validacion) {
      avisos.error(validacion);
      setArchivo(null);
      return;
    }
    setSubiendo(true);
    try {
      const respuesta = await imagenService.subirEvidencia(file);
      permisoForm.setValue("urlEvidencia", respuesta.urlEvidencia, {
        shouldValidate: true,
      });
      avisos.exito("Evidencia cargada");
    } catch (err) {
      avisos.error(mensajeDesdeApi(err));
      setArchivo(null);
    } finally {
      setSubiendo(false);
    }
  };

  const enviarPermiso = async (values: CrearPermisoTutorFormValues) => {
    await tutorService.crearPermiso(values);
    avisos.exito("Solicitud enviada");
    setModalAbierto(false);
    resetFormulario();
    await cargar();
  };

  const { enviar, enviando, error: errorEnvio, limpiarError } = useEnvio(enviarPermiso);

  const onSubmitPermiso = permisoForm.handleSubmit(
    async (values) => {
      setErrorForm(null);
      limpiarError();
      setGuardando(true);
      try {
        await enviar(values);
      } catch (err) {
        setErrorForm(mensajeDesdeApi(err));
      } finally {
        setGuardando(false);
      }
    },
    (errors) => enfocarPrimerInvalido(errors, permisoForm.setFocus),
  );

  const confirmarCancelacion = async () => {
    if (cancelarId == null) return;
    setGuardando(true);
    try {
      await tutorService.cancelarPermiso(cancelarId);
      avisos.exito("Solicitud cancelada");
      setCancelarId(null);
      await cargar();
    } catch (err) {
      avisos.error(mensajeDesdeApi(err));
    } finally {
      setGuardando(false);
    }
  };

  const cargado = !loading && error == null;
  const avisoAusente = avisoReferenciaAusenteVisible(
    ref,
    cargado,
    items,
    getIdPermiso,
  );

  return (
    <div className="space-y-4">
      <AvisoReferenciaAusente visible={avisoAusente} onDescartar={limpiar} />
      <Button type="button" onClick={() => setModalAbierto(true)}>
        Solicitar permiso
      </Button>

      <ListaTarjetas
        items={items}
        claveDe={getIdPermiso}
        fechaDe={(p) => p.fechaInicio}
        referenciaId={ref}
        referenciaGetId={getIdPermiso}
        referenciaCargado={cargado}
        onReferenciaLimpiar={limpiar}
        cargando={loading && !items.length}
        error={error}
        onReintentar={() => void cargar()}
        vacio={{
          titulo: "Sin permisos",
          descripcion:
            "No hay permisos vinculados a este estudiante en la gestión actual.",
        }}
        renderItem={(permiso) => (
          <ItemLista
            titulo={permiso.motivo}
            fecha={permiso.fechaInicio}
            estado={{ tipo: "permiso", valor: permiso.estado }}
            meta={
              <span>
                {permiso.fechaInicio} — {permiso.fechaFin}
              </span>
            }
            destacado={permiso.idPermiso}
            className={cn(
              permiso.vinculacion === "ESTUDIANTE" && "border-marino-600/30",
            )}
            acciones={
              permiso.esPropio && permiso.estado === "PENDIENTE" ? (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setCancelarId(permiso.idPermiso)}
                >
                  Cancelar solicitud
                </Button>
              ) : undefined
            }
          >
            <div className="space-y-3 text-sm">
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
            </div>
          </ItemLista>
        )}
      />

      <Modal
        open={modalAbierto}
        onClose={() => {
          setModalAbierto(false);
          resetFormulario();
        }}
        confirmarCierre={confirmarCierre}
        title="Solicitar permiso"
        descripcion="Indique el motivo, el rango de fechas y adjunte una evidencia."
        wide
        pie={
          <FormActions
            cancelar={
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setModalAbierto(false);
                  resetFormulario();
                }}
              >
                Cancelar
              </Button>
            }
            principal={
              <Button
                type="submit"
                form="tutor-permiso-form"
                loading={guardando || enviando}
                loadingText="Enviando…"
                disabled={subiendo}
              >
                Enviar solicitud
              </Button>
            }
          />
        }
      >
        <form id="tutor-permiso-form" onSubmit={onSubmitPermiso} noValidate className="space-y-4">
          {errorForm ?? errorEnvio ? (
            <Aviso variante="error" descripcion={errorForm ?? errorEnvio ?? ""} />
          ) : null}
          <Campo etiqueta="Motivo" requerido error={permisoForm.formState.errors.motivo?.message}>
            <Textarea {...permisoForm.register("motivo")} />
          </Campo>
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo etiqueta="Desde" requerido error={permisoForm.formState.errors.fechaInicio?.message}>
              <Input type="date" {...permisoForm.register("fechaInicio")} />
            </Campo>
            <Campo etiqueta="Hasta" requerido error={permisoForm.formState.errors.fechaFin?.message}>
              <Input type="date" {...permisoForm.register("fechaFin")} />
            </Campo>
          </div>
          <Campo
            etiqueta="Evidencia (imagen)"
            requerido
            error={permisoForm.formState.errors.urlEvidencia?.message}
          >
            <Input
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
          </Campo>
        </form>
      </Modal>

      <ConfirmDialog
        open={cancelarId != null}
        title="Cancelar solicitud"
        description="¿Desea cancelar esta solicitud de permiso? Esta acción no se puede deshacer."
        variante="destructiva"
        confirmLabel="Cancelar solicitud"
        loading={guardando}
        onConfirm={() => void confirmarCancelacion()}
        onCancel={() => setCancelarId(null)}
      />
    </div>
  );
}