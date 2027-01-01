"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import * as React from "react";
import { useEffect, useMemo } from "react";
import { useForm, type FieldValues, type UseFormReturn } from "react-hook-form";
import { Aviso } from "@/components/shared/aviso";
import { Campo } from "@/components/shared/campo";
import { FormActions } from "@/components/shared/form-actions";
import { SelectCampo } from "@/components/shared/select-campo";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { enfocarPrimerInvalido } from "@/lib/foco-formulario";
import { useModalConCambios } from "@/hooks/use-modal-con-cambios";
import { CARGOS, ETIQUETAS_CARGO } from "@/features/admin/lib/cargos";
import { ROLES, ROLES_OPCIONES, type NombreRol } from "@/constants/roles";
import { edicionSchemas, registroSchemas } from "@/schemas/usuario.schema";
import type { UsuarioPublico } from "@/types/auth";

type Modo = "crear" | "editar";

type UsuarioFormModalProps = {
  open: boolean;
  modo: Modo;
  tipoInicial: NombreRol;
  usuario?: UsuarioPublico | null;
  loading?: boolean;
  errorServidor?: string | null;
  onClose: () => void;
  onSubmit: (tipo: NombreRol, values: Record<string, unknown>) => Promise<void>;
};

export function UsuarioFormModal({
  open,
  modo,
  tipoInicial,
  usuario,
  loading,
  errorServidor,
  onClose,
  onSubmit,
}: UsuarioFormModalProps) {
  const [tipo, setTipo] = React.useState<NombreRol>(tipoInicial);

  const schema = useMemo(() => {
    return modo === "crear" ? registroSchemas[tipo] : edicionSchemas[tipo];
  }, [modo, tipo]);

  const form = useForm({
    // Esquema dinámico por rol/modo: el resolver cambia en runtime.
    resolver: zodResolver(schema) as never,
    defaultValues: valoresIniciales(modo, tipoInicial, usuario),
  });

  useEffect(() => {
    if (!open) return;
    form.reset(valoresIniciales(modo, tipoInicial, usuario));
  }, [open, modo, tipoInicial, usuario, form]);

  useEffect(() => {
    if (!open || modo === "editar") return;
    form.reset(valoresIniciales("crear", tipo, null));
  }, [tipo, open, modo, form]);

  const { confirmarCierre } = useModalConCambios(form);

  const submit = form.handleSubmit(
    async (values) => {
      const payload = { ...values } as FieldValues & { confirmPassword?: string };
      delete payload.confirmPassword;
      await onSubmit(tipo, payload as Record<string, unknown>);
    },
    (errs) => enfocarPrimerInvalido(errs, form.setFocus),
  );

  const errors = form.formState.errors;

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => form.setFocus("nombre"), 0);
    return () => window.clearTimeout(t);
  }, [open, form]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      confirmarCierre={confirmarCierre}
      title={modo === "crear" ? "Nuevo usuario" : "Editar usuario"}
      descripcion={
        modo === "crear"
          ? "Complete los datos del nuevo usuario del sistema."
          : "Actualice los datos del usuario seleccionado."
      }
      wide
      pie={
        <FormActions
          cancelar={
            <Button type="button" variant="secondary" onClick={onClose} disabled={loading}>
              Cancelar
            </Button>
          }
          principal={
            <Button type="submit" form="usuario-form-modal" loading={loading} loadingText="Guardando…">
              Guardar
            </Button>
          }
        />
      }
    >
      <form id="usuario-form-modal" onSubmit={submit} className="space-y-4" noValidate>
        {errorServidor ? (
          <Aviso variante="error" descripcion={errorServidor} />
        ) : null}
        {modo === "crear" ? (
          <Campo etiqueta="Tipo de usuario" requerido>
            <SelectCampo
              value={tipo}
              onChange={(e) => setTipo(e.target.value as NombreRol)}
              options={ROLES_OPCIONES.map((op) => ({
                value: op.value,
                label: op.label,
              }))}
            />
          </Campo>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <Campo etiqueta="Nombre" error={errors.nombre?.message as string}>
            <Input {...form.register("nombre")} />
          </Campo>
          <Campo etiqueta="Apellido paterno" error={errors.paterno?.message as string}>
            <Input {...form.register("paterno")} />
          </Campo>
          <Campo etiqueta="Apellido materno" error={errors.materno?.message as string}>
            <Input {...form.register("materno")} />
          </Campo>
          <Campo etiqueta="Username" error={errors.username?.message as string}>
            <Input {...form.register("username")} autoComplete="off" />
          </Campo>
          <Campo etiqueta="CI" error={errors.ci?.message as string}>
            <Input {...form.register("ci")} />
          </Campo>
        </div>

        {modo === "crear" ? (
          <p className="text-sm text-muted-foreground">
            El sistema generará una contraseña temporal que se mostrará una sola vez
            tras crear el usuario.
          </p>
        ) : null}

        <SubtipoFields tipo={tipo} form={form} />
      </form>
    </Modal>
  );
}

function SubtipoFields({
  tipo,
  form,
}: {
  tipo: NombreRol;
  form: UseFormReturn<Record<string, unknown>>;
}) {
  const errors = form.formState.errors;

  if (tipo === ROLES.ADMINISTRADOR) {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo etiqueta="Cargo" error={errors.cargo?.message as string}>
          <SelectCampo
            options={[
              { value: "", label: "Seleccione…" },
              ...([CARGOS.DIRECCION, CARGOS.SECRETARIA] as const).map((c) => ({
                value: c,
                label: ETIQUETAS_CARGO[c],
              })),
            ]}
            {...form.register("cargo")}
          />
        </Campo>
        <Campo etiqueta="Descripción" error={errors.descripcion?.message as string}>
          <Input {...form.register("descripcion")} />
        </Campo>
      </div>
    );
  }
  if (tipo === ROLES.DOCENTE) {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo etiqueta="Título" error={errors.titulo?.message as string}>
          <Input {...form.register("titulo")} />
        </Campo>
        <Campo etiqueta="Especialidad" error={errors.especialidad?.message as string}>
          <Input {...form.register("especialidad")} />
        </Campo>
      </div>
    );
  }
  if (tipo === ROLES.PSICOLOGO) {
    return (
      <Campo etiqueta="Especialidad" error={errors.especialidad?.message as string}>
        <Input {...form.register("especialidad")} />
      </Campo>
    );
  }
  if (tipo === ROLES.ESTUDIANTE) {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo etiqueta="Fecha de nacimiento" error={errors.fecNaci?.message as string}>
          <Input type="date" {...form.register("fecNaci")} />
        </Campo>
        <Campo etiqueta="RUDE" error={errors.rude?.message as string}>
          <Input {...form.register("rude")} />
        </Campo>
        <Campo etiqueta="Dirección" error={errors.direccion?.message as string}>
          <Input className="sm:col-span-2" {...form.register("direccion")} />
        </Campo>
      </div>
    );
  }
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Campo etiqueta="Teléfono" error={errors.telefono?.message as string}>
        <Input {...form.register("telefono")} />
      </Campo>
      <Campo etiqueta="Contacto adicional" error={errors.contactoAdicional?.message as string}>
        <Input {...form.register("contactoAdicional")} />
      </Campo>
      <Campo etiqueta="Dirección" error={errors.direccion?.message as string}>
        <Input className="sm:col-span-2" {...form.register("direccion")} />
      </Campo>
    </div>
  );
}

function valoresIniciales(
  modo: Modo,
  tipo: NombreRol,
  usuario?: UsuarioPublico | null,
): FieldValues {
  if (modo === "crear") {
    const base = {
      nombre: "",
      paterno: "",
      materno: "",
      username: "",
      ci: "",
    };
    switch (tipo) {
      case ROLES.ADMINISTRADOR:
        return { ...base, cargo: CARGOS.SECRETARIA, descripcion: "" };
      case ROLES.DOCENTE:
        return { ...base, titulo: "", especialidad: "" };
      case ROLES.ESTUDIANTE:
        return { ...base, fecNaci: "", direccion: "", rude: "" };
      case ROLES.TUTOR:
        return { ...base, telefono: "", direccion: "", contactoAdicional: "" };
      case ROLES.PSICOLOGO:
        return { ...base, especialidad: "" };
    }
  }

  const u = usuario!;
  const baseEdit = {
    nombre: u.nombre,
    paterno: u.paterno,
    materno: u.materno ?? "",
    username: u.username,
    ci: u.ci,
  };

  if (u.administrador) {
    return {
      ...baseEdit,
      cargo: u.administrador.cargo,
      descripcion: u.administrador.descripcion ?? "",
    };
  }
  if (u.docente) {
    return {
      ...baseEdit,
      titulo: u.docente.titulo,
      especialidad: u.docente.especialidad,
    };
  }
  if (u.estudiante) {
    return {
      ...baseEdit,
      fecNaci: u.estudiante.fecNaci,
      direccion: u.estudiante.direccion,
      rude: u.estudiante.rude,
    };
  }
  if (u.tutor) {
    return {
      ...baseEdit,
      telefono: u.tutor.telefono,
      direccion: u.tutor.direccion,
      contactoAdicional: u.tutor.contactoAdicional ?? "",
    };
  }
  if (u.psicologo) {
    return {
      ...baseEdit,
      especialidad: u.psicologo.especialidad,
    };
  }
  return {
    ...baseEdit,
    telefono: "",
    direccion: "",
    contactoAdicional: "",
  };
}