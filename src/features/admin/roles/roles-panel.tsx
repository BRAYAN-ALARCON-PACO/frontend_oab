"use client";

import type React from "react";
import { Pencil, Plus } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { useCargarDatos } from "@/hooks/use-cargar-datos";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { avisos } from "@/lib/avisos";

import { BadgeEstado } from "@/components/shared/badge-estado";
import {
  DataTable,
  type AccionTabla,
  type ColumnaTabla,
} from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { PaginaAjustada } from "@/components/shared/pagina-ajustada";
import { Aviso } from "@/components/shared/aviso";
import { Campo } from "@/components/shared/campo";
import { FormActions } from "@/components/shared/form-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { enfocarPrimerInvalido } from "@/lib/foco-formulario";
import { useModalConCambios } from "@/hooks/use-modal-con-cambios";
import { ROLES, esRolSistema } from "@/constants/roles";
import { mensajeDesdeAxios } from "@/lib/api-error";
import {
  actualizarRolSchema,
  crearRolSchema,
  type ActualizarRolFormValues,
  type CrearRolFormValues,
} from "@/schemas/rol.schema";
import { rolService } from "@/services/rol.service";
import type { Rol } from "@/types/auth";

export function RolesPanel() {
  const [roles, setRoles] = useState<Rol[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<"crear" | "editar" | null>(null);
  const [editando, setEditando] = useState<Rol | null>(null);
  const [saving, setSaving] = useState(false);
  const [errorCrear, setErrorCrear] = useState<string | null>(null);
  const [errorEditar, setErrorEditar] = useState<string | null>(null);

  const crearForm = useForm<CrearRolFormValues>({
    resolver: zodResolver(crearRolSchema),
    defaultValues: { nombre: "", descripcion: "", activo: true },
  });

  const editarForm = useForm<ActualizarRolFormValues>({
    resolver: zodResolver(actualizarRolSchema),
  });

  const cargar = useCallback(async () => {
    setLoading(true);
    try {
      setRoles(await rolService.listar());
    } catch (error) {
      avisos.error(mensajeDesdeAxios(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useCargarDatos(cargar, [cargar]);

  const abrirEditar = useCallback((rol: Rol) => {
    setEditando(rol);
    editarForm.reset({
      nombre: rol.nombre,
      descripcion: rol.descripcion ?? "",
      activo: rol.activo,
    });
    setModal("editar");
  }, [editarForm]);

  const columnas = useMemo((): ColumnaTabla<Rol>[] => {
    return [
      {
        id: "nombre",
        encabezado: "Nombre",
        principal: true,
        ordenable: true,
        valorOrden: (rol) => rol.nombre,
        celda: (rol) => <span className="font-medium">{rol.nombre}</span>,
      },
      {
        id: "descripcion",
        encabezado: "Descripción",
        ordenable: true,
        valorOrden: (rol) => rol.descripcion ?? "",
        celda: (rol) => (
          <span className="text-muted-foreground">{rol.descripcion ?? "—"}</span>
        ),
      },
      {
        id: "estado",
        encabezado: "Estado",
        ordenable: true,
        valorOrden: (rol) => rol.activo,
        celda: (rol) => <BadgeEstado tipo="usuario" valor={rol.activo} />,
      },
      {
        id: "creado",
        encabezado: "Creado",
        ordenable: true,
        valorOrden: (rol) => rol.fechaCreacion,
        celda: (rol) => (
          <span className="text-xs text-muted-foreground">
            {new Date(rol.fechaCreacion).toLocaleString()}
          </span>
        ),
      },
    ];
  }, []);

  const acciones = useCallback(
    (rol: Rol): AccionTabla<Rol>[] => [
      {
        id: "editar",
        etiqueta: "Editar",
        icono: Pencil,
        onClick: () => abrirEditar(rol),
      },
    ],
    [abrirEditar],
  );

  const { confirmarCierre: confirmarCierreCrear } = useModalConCambios(crearForm);
  const { confirmarCierre: confirmarCierreEditar } = useModalConCambios(editarForm);

  const crear = crearForm.handleSubmit(
    async (values) => {
      setSaving(true);
      setErrorCrear(null);
      try {
        await rolService.crear({
          nombre: values.nombre,
          activo: values.activo,
          descripcion: values.descripcion || null,
        });
        avisos.exito("Rol creado");
        setModal(null);
        crearForm.reset();
        await cargar();
      } catch (error) {
        setErrorCrear(mensajeDesdeAxios(error));
      } finally {
        setSaving(false);
      }
    },
    (errors) => enfocarPrimerInvalido(errors, crearForm.setFocus),
  );

  const editar = editarForm.handleSubmit(
    async (values) => {
    if (!editando) return;
    setSaving(true);
    setErrorEditar(null);
    try {
      const sistema = esRolSistema(editando.nombre);
      const payload: {
        nombre?: string;
        activo?: boolean;
        descripcion?: string | null;
      } = {
        descripcion: values.descripcion ? values.descripcion : null,
      };
      if (!sistema && values.nombre) payload.nombre = values.nombre;
      if (!(sistema && editando.nombre === ROLES.ADMINISTRADOR)) {
        if (values.activo !== undefined) payload.activo = values.activo;
      }
      await rolService.actualizar(editando.idRol, payload);
      avisos.exito("Rol actualizado");
      setModal(null);
      await cargar();
    } catch (error) {
      setErrorEditar(mensajeDesdeAxios(error));
    } finally {
      setSaving(false);
    }
    },
    (errors) => enfocarPrimerInvalido(errors, editarForm.setFocus),
  );

  return (
    <>
      <PaginaAjustada>
        <PageHeader
          className="shrink-0"
          titulo="Roles"
          subtitulo="Los roles del sistema no pueden renombrarse; el rol administrador no puede desactivarse."
          acciones={
            <Button type="button" onClick={() => setModal("crear")}>
              <Plus className="size-4" />
              Nuevo rol
            </Button>
          }
        />
        <DataTable
          ajustada
          className="min-h-0 flex-1 flex flex-col"
          columnas={columnas}
          datos={roles}
          clave={(rol) => rol.idRol}
          cargando={loading}
          sinPaginacion
          etiquetaFilas="roles"
          vacio={{ titulo: "Sin roles", descripcion: "Crea el primer rol con el botón de arriba." }}
          acciones={acciones}
        />
      </PaginaAjustada>

      <Modal
        open={modal === "crear"}
        onClose={() => {
          setModal(null);
          setErrorCrear(null);
        }}
        confirmarCierre={confirmarCierreCrear}
        title="Crear rol"
        descripcion="Defina el nombre y la descripción del nuevo rol."
        pie={
          <FormActions
            cancelar={
              <Button type="button" variant="secondary" onClick={() => setModal(null)}>
                Cancelar
              </Button>
            }
            principal={
              <Button type="submit" form="rol-crear-form" loading={saving} loadingText="Guardando…">
                Crear
              </Button>
            }
          />
        }
      >
        <form id="rol-crear-form" onSubmit={crear} className="space-y-4" noValidate>
          {errorCrear ? <Aviso variante="error" descripcion={errorCrear} /> : null}
          <Campo etiqueta="Nombre" requerido error={crearForm.formState.errors.nombre?.message}>
            <Input {...crearForm.register("nombre")} />
          </Campo>
          <Campo etiqueta="Descripción" opcional error={crearForm.formState.errors.descripcion?.message}>
            <Input {...crearForm.register("descripcion")} />
          </Campo>
          <label className="flex min-h-11 items-center gap-2 text-sm">
            <input type="checkbox" {...crearForm.register("activo")} />
            Activo
          </label>
        </form>
      </Modal>

      <Modal
        open={modal === "editar"}
        onClose={() => {
          setModal(null);
          setErrorEditar(null);
        }}
        confirmarCierre={confirmarCierreEditar}
        title="Editar rol"
        descripcion="Actualice los datos del rol seleccionado."
        pie={
          <FormActions
            cancelar={
              <Button type="button" variant="secondary" onClick={() => setModal(null)}>
                Cancelar
              </Button>
            }
            principal={
              <Button type="submit" form="rol-editar-form" loading={saving} loadingText="Guardando…">
                Guardar cambios
              </Button>
            }
          />
        }
      >
        {editando ? (
          <form id="rol-editar-form" onSubmit={editar} className="space-y-4" noValidate>
            {errorEditar ? <Aviso variante="error" descripcion={errorEditar} /> : null}
            <Campo etiqueta="Nombre" requerido error={editarForm.formState.errors.nombre?.message}>
              <Input
                {...editarForm.register("nombre")}
                disabled={esRolSistema(editando.nombre)}
              />
            </Campo>
            <Campo etiqueta="Descripción" opcional error={editarForm.formState.errors.descripcion?.message}>
              <Input {...editarForm.register("descripcion")} />
            </Campo>
            <label className="flex min-h-11 items-center gap-2 text-sm">
              <input
                type="checkbox"
                {...editarForm.register("activo")}
                disabled={
                  esRolSistema(editando.nombre) &&
                  editando.nombre === ROLES.ADMINISTRADOR
                }
              />
              Activo
            </label>
            {editando.nombre === ROLES.ADMINISTRADOR ? (
              <p className="text-xs text-muted-foreground">
                El rol administrador no puede desactivarse.
              </p>
            ) : null}
          </form>
        ) : null}
      </Modal>
    </>
  );
}
