"use client";

import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RUTAS_AUTH } from "@/lib/auth-routing";
import { nombreCompleto } from "@/lib/usuario-display";
import { normalizarNombreRol, ROLES, ROLES_OPCIONES } from "@/constants/roles";
import { TutorContactoForm } from "@/features/tutor/components/tutor-contacto-form";
import { useAuthStore } from "@/stores/auth.store";

export function PerfilPanel() {
  const usuario = useAuthStore((s) => s.usuario);
  if (!usuario) return null;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Datos de cuenta</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <Row label="Nombre" value={nombreCompleto(usuario)} />
          <Row label="Username" value={`@${usuario.username}`} />
          <Row label="CI" value={usuario.ci} />
          <Row label="Rol" value={etiquetaRolUsuario(usuario.rol?.nombre)} />
          <CambioPswdRow cambioPswd={usuario.cambioPswd} />
          <Button asChild variant="secondary" className="mt-2">
            <Link href={RUTAS_AUTH.cambiarPassword}>Cambiar contraseña</Link>
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Datos del perfil</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <SubtipoFields usuario={usuario} />
        </CardContent>
      </Card>
    </div>
  );
}

function etiquetaRolUsuario(nombre: string | undefined): string {
  const rol = normalizarNombreRol(nombre);
  if (!rol) return "—";
  return ROLES_OPCIONES.find((o) => o.value === rol)?.label ?? "—";
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}

function CambioPswdRow({ cambioPswd }: { cambioPswd: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">Estado de contraseña</span>
      {cambioPswd ? (
        <Badge variant="warning">Cambio pendiente</Badge>
      ) : (
        <Badge variant="success">Actualizada</Badge>
      )}
    </div>
  );
}

function SubtipoFields({ usuario }: { usuario: NonNullable<ReturnType<typeof useAuthStore.getState>["usuario"]> }) {
  if (usuario.administrador) {
    return (
      <>
        <Row label="Cargo" value={usuario.administrador.cargo} />
        <Row
          label="Descripción"
          value={usuario.administrador.descripcion ?? "—"}
        />
      </>
    );
  }
  if (usuario.docente) {
    return (
      <>
        <Row label="Título" value={usuario.docente.titulo} />
        <Row label="Especialidad" value={usuario.docente.especialidad} />
      </>
    );
  }
  if (usuario.estudiante) {
    return (
      <>
        <Row label="Fecha de nacimiento" value={usuario.estudiante.fecNaci} />
        <Row label="Dirección" value={usuario.estudiante.direccion} />
        <Row label="RUDE" value={usuario.estudiante.rude} />
      </>
    );
  }
  if (usuario.tutor) {
    const soloLectura = usuario.rol?.nombre !== ROLES.TUTOR;
    return (
      <>
        <Row label="Teléfono" value={usuario.tutor.telefono} />
        <Row label="Dirección" value={usuario.tutor.direccion} />
        <Row
          label="Contacto adicional"
          value={usuario.tutor.contactoAdicional ?? "—"}
        />
        {soloLectura ? null : <TutorContactoForm />}
      </>
    );
  }
  if (usuario.psicologo) {
    return (
      <Row label="Especialidad" value={usuario.psicologo.especialidad} />
    );
  }
  return <p className="text-muted-foreground">Sin datos de subtipo.</p>;
}