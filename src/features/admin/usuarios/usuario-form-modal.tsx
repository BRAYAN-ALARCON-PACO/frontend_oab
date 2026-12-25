"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import * as React from "react";
import { useEffect, useMemo } from "react";
import { useForm, type FieldValues, type UseFormReturn } from "react-hook-form";
import { PasswordField } from "@/components/auth/PasswordField";
import { PasswordRequirements } from "@/components/auth/PasswordRequirements";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  onClose: () => void;
  onSubmit: (tipo: NombreRol, values: Record<string, unknown>) => Promise<void>;
};

export function UsuarioFormModal({
  open,
  modo,
  tipoInicial,
  usuario,
  loading,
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
    setTipo(tipoInicial);
    form.reset(valoresIniciales(modo, tipoInicial, usuario));
  }, [open, modo, tipoInicial, usuario, form]);

  useEffect(() => {
    if (!open || modo === "editar") return;
    form.reset(valoresIniciales("crear", tipo, null));
  }, [tipo, open, modo, form]);

  const passwordNueva = modo === "crear" ? String(form.watch("password") ?? "") : "";

  const submit = form.handleSubmit(async (values) => {
    const payload = { ...values } as FieldValues & { confirmPassword?: string };
    delete payload.confirmPassword;
    await onSubmit(tipo, payload as Record<string, unknown>);
  });

  const errors = form.formState.errors;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={modo === "crear" ? "Nuevo usuario" : "Editar usuario"}
      wide
    >
      <form onSubmit={submit} className="space-y-4">
        {modo === "crear" ? (
          <div className="space-y-1.5">
            <Label htmlFor="tipo">Tipo de usuario</Label>
            <select
              id="tipo"
              className="h-11 w-full rounded-xl border border-border bg-card px-3 text-sm"
              value={tipo}
              onChange={(e) => setTipo(e.target.value as NombreRol)}
            >
              {ROLES_OPCIONES.map((op) => (
                <option key={op.value} value={op.value}>
                  {op.label}
                </option>
              ))}
            </select>
          </div>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nombre" error={errors.nombre?.message as string}>
            <Input {...form.register("nombre")} />
          </Field>
          <Field label="Apellido paterno" error={errors.paterno?.message as string}>
            <Input {...form.register("paterno")} />
          </Field>
          <Field label="Apellido materno" error={errors.materno?.message as string}>
            <Input {...form.register("materno")} />
          </Field>
          <Field label="Username" error={errors.username?.message as string}>
            <Input {...form.register("username")} autoComplete="off" />
          </Field>
          <Field label="CI" error={errors.ci?.message as string}>
            <Input {...form.register("ci")} />
          </Field>
        </div>

        {modo === "crear" ? (
          <p className="text-sm text-muted-foreground">
            El sistema generará una contraseña temporal que se mostrará una sola vez
            tras crear el usuario.
          </p>
        ) : null}

        <SubtipoFields tipo={tipo} form={form} />

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? "Guardando…" : "Guardar"}
          </Button>
        </div>
      </form>
    </Modal>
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
        <Field label="Cargo" error={errors.cargo?.message as string}>
          <select
            className="h-11 w-full rounded-xl border border-border bg-card px-3 text-sm"
            {...form.register("cargo")}
          >
            <option value="">Seleccione…</option>
            {([CARGOS.DIRECCION, CARGOS.SECRETARIA] as const).map(
              (c) => (
                <option key={c} value={c}>
                  {ETIQUETAS_CARGO[c]}
                </option>
              ),
            )}
          </select>
        </Field>
        <Field label="Descripción" error={errors.descripcion?.message as string}>
          <Input {...form.register("descripcion")} />
        </Field>
      </div>
    );
  }
  if (tipo === ROLES.DOCENTE) {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Título" error={errors.titulo?.message as string}>
          <Input {...form.register("titulo")} />
        </Field>
        <Field label="Especialidad" error={errors.especialidad?.message as string}>
          <Input {...form.register("especialidad")} />
        </Field>
      </div>
    );
  }
  if (tipo === ROLES.PSICOLOGO) {
    return (
      <Field label="Especialidad" error={errors.especialidad?.message as string}>
        <Input {...form.register("especialidad")} />
      </Field>
    );
  }
  if (tipo === ROLES.ESTUDIANTE) {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Fecha de nacimiento" error={errors.fecNaci?.message as string}>
          <Input type="date" {...form.register("fecNaci")} />
        </Field>
        <Field label="RUDE" error={errors.rude?.message as string}>
          <Input {...form.register("rude")} />
        </Field>
        <Field label="Dirección" error={errors.direccion?.message as string}>
          <Input className="sm:col-span-2" {...form.register("direccion")} />
        </Field>
      </div>
    );
  }
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Teléfono" error={errors.telefono?.message as string}>
        <Input {...form.register("telefono")} />
      </Field>
      <Field label="Contacto adicional" error={errors.contactoAdicional?.message as string}>
        <Input {...form.register("contactoAdicional")} />
      </Field>
      <Field label="Dirección" error={errors.direccion?.message as string}>
        <Input className="sm:col-span-2" {...form.register("direccion")} />
      </Field>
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