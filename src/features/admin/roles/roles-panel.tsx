"use client";

import type React from "react";
import { Pencil, Plus } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Modal } from "@/components/ui/modal";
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
      toast.error(mensajeDesdeAxios(error));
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

  const abrirEditar = (rol: Rol) => {
    setEditando(rol);
    editarForm.reset({
      nombre: rol.nombre,
      descripcion: rol.descripcion ?? "",
      activo: rol.activo,
    });
    setModal("editar");
  };

  const crear = crearForm.handleSubmit(async (values) => {
    setSaving(true);
    try {
      await rolService.crear({
        nombre: values.nombre,
        activo: values.activo,
        descripcion: values.descripcion || null,
      });
      toast.success("Rol creado");
      setModal(null);
      crearForm.reset();
      await cargar();
    } catch (error) {
      toast.error(mensajeDesdeAxios(error));
    } finally {
      setSaving(false);
    }
  });

  const editar = editarForm.handleSubmit(async (values) => {
    if (!editando) return;
    setSaving(true);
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
      toast.success("Rol actualizado");
      setModal(null);
      await cargar();
    } catch (error) {
      toast.error(mensajeDesdeAxios(error));
    } finally {
      setSaving(false);
    }
  });

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <div>
          <CardTitle>Roles</CardTitle>
          <p className="text-sm text-muted-foreground">
            Los roles del sistema no pueden renombrarse; el rol administrador no puede
            desactivarse.
          </p>
        </div>
        <Button type="button" onClick={() => setModal("crear")}>
          <Plus className="size-4" />
          Nuevo rol
        </Button>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Nombre</th>
                <th className="px-4 py-3">Descripción</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3">Creado</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                    Cargando…
                  </td>
                </tr>
              ) : (
                roles.map((rol) => (
                  <tr key={rol.idRol} className="border-t border-border/70">
                    <td className="px-4 py-3 font-medium">{rol.nombre}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {rol.descripcion ?? "—"}
                    </td>
                    <td className="px-4 py-3">
                      {rol.activo ? (
                        <Badge variant="success">Activo</Badge>
                      ) : (
                        <Badge variant="muted">Inactivo</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {new Date(rol.fechaCreacion).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button type="button" size="sm" variant="secondary" onClick={() => abrirEditar(rol)}>
                        <Pencil className="size-3.5" />
                        Editar
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </CardContent>

      <Modal open={modal === "crear"} onClose={() => setModal(null)} title="Crear rol">
        <form onSubmit={crear} className="space-y-4">
          <Field label="Nombre" error={crearForm.formState.errors.nombre?.message}>
            <Input {...crearForm.register("nombre")} />
          </Field>
          <Field label="Descripción" error={crearForm.formState.errors.descripcion?.message}>
            <Input {...crearForm.register("descripcion")} />
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" {...crearForm.register("activo")} />
            Activo
          </label>
          <Button type="submit" disabled={saving}>
            {saving ? "Guardando…" : "Crear"}
          </Button>
        </form>
      </Modal>

      <Modal open={modal === "editar"} onClose={() => setModal(null)} title="Editar rol">
        {editando ? (
          <form onSubmit={editar} className="space-y-4">
            <Field label="Nombre" error={editarForm.formState.errors.nombre?.message}>
              <Input
                {...editarForm.register("nombre")}
                disabled={esRolSistema(editando.nombre)}
              />
            </Field>
            <Field label="Descripción" error={editarForm.formState.errors.descripcion?.message}>
              <Input {...editarForm.register("descripcion")} />
            </Field>
            <label className="flex items-center gap-2 text-sm">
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
            <Button type="submit" disabled={saving}>
              {saving ? "Guardando…" : "Guardar cambios"}
            </Button>
          </form>
        ) : null}
      </Modal>
    </Card>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
      {error ? <p className="text-xs text-red-600">{error}</p> : null}
    </div>
  );
}