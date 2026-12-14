"use client";

import { KeyRound, Pencil, Plus } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import { ResetPasswordModal } from "@/features/admin/usuarios/reset-password-modal";
import { UsuarioFormModal } from "@/features/admin/usuarios/usuario-form-modal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import {
  ROLES,
  ROLES_OPCIONES,
  normalizarNombreRol,
  type NombreRol,
} from "@/constants/roles";
import { mensajeDesdeAxios } from "@/lib/api-error";
import { coincideBusquedaUsuario, nombreCompleto } from "@/lib/usuario-display";
import { authService } from "@/services/auth.service";
import {
  actualizarUsuarioPorRol,
  usuarioService,
} from "@/services/usuario.service";
import type { UsuarioPublico } from "@/types/auth";

type FiltroRol = "todos" | NombreRol;

export function UsuariosPanel() {
  const [usuarios, setUsuarios] = useState<UsuarioPublico[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtroRol, setFiltroRol] = useState<FiltroRol>("todos");
  const [busqueda, setBusqueda] = useState("");
  const [modalAbierto, setModalAbierto] = useState(false);
  const [modo, setModo] = useState<"crear" | "editar">("crear");
  const [seleccionado, setSeleccionado] = useState<UsuarioPublico | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [confirmReset, setConfirmReset] = useState<UsuarioPublico | null>(null);
  const [reseteando, setReseteando] = useState(false);
  const [passwordTemporal, setPasswordTemporal] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setLoading(true);
    try {
      const data = await usuarioService.listar();
      setUsuarios(data);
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

  const filtrados = useMemo(() => {
    return usuarios.filter((u) => {
      const rol = normalizarNombreRol(u.rol?.nombre ?? null);
      if (filtroRol !== "todos" && rol !== filtroRol) return false;
      return coincideBusquedaUsuario(u, busqueda);
    });
  }, [usuarios, filtroRol, busqueda]);

  const abrirCrear = () => {
    setModo("crear");
    setSeleccionado(null);
    setModalAbierto(true);
  };

  const abrirEditar = (usuario: UsuarioPublico) => {
    setModo("editar");
    setSeleccionado(usuario);
    setModalAbierto(true);
  };

  const tipoDeUsuario = (usuario: UsuarioPublico | null): NombreRol => {
    return normalizarNombreRol(usuario?.rol?.nombre ?? null) ?? ROLES.ESTUDIANTE;
  };

  const guardar = async (tipo: NombreRol, values: Record<string, unknown>) => {
    setGuardando(true);
    try {
      if (modo === "crear") {
        await authService.register(tipo, values);
        toast.success("Usuario creado");
      } else if (seleccionado) {
        await actualizarUsuarioPorRol(seleccionado, tipo, values);
        toast.success("Usuario actualizado");
      }
      setModalAbierto(false);
      await cargar();
    } catch (error) {
      toast.error(mensajeDesdeAxios(error));
    } finally {
      setGuardando(false);
    }
  };

  const confirmarReset = async () => {
    if (!confirmReset) return;
    setReseteando(true);
    try {
      const res = await usuarioService.resetearPassword(confirmReset.idUsuario);
      setPasswordTemporal(res.passwordTemporal);
      toast.success(res.message);
      setConfirmReset(null);
      await cargar();
    } catch (error) {
      toast.error(mensajeDesdeAxios(error));
    } finally {
      setReseteando(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Usuarios</CardTitle>
            <p className="text-sm text-muted-foreground">
              Alta vía registro, edición transaccional por rol y reseteo de contraseña.
            </p>
          </div>
          <Button type="button" onClick={abrirCrear}>
            <Plus className="size-4" />
            Nuevo usuario
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <Input
              placeholder="Buscar por nombre, username, CI o RUDE…"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="sm:max-w-md"
            />
            <select
              className="h-11 rounded-xl border border-border bg-card px-3 text-sm sm:w-52"
              value={filtroRol}
              onChange={(e) => setFiltroRol(e.target.value as FiltroRol)}
            >
              <option value="todos">Todos los roles</option>
              {ROLES_OPCIONES.map((op) => (
                <option key={op.value} value={op.value}>
                  {op.label}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Usuario</th>
                  <th className="px-4 py-3">Rol</th>
                  <th className="px-4 py-3">CI</th>
                  <th className="px-4 py-3">Contraseña</th>
                  <th className="px-4 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                      Cargando usuarios…
                    </td>
                  </tr>
                ) : filtrados.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                      Sin resultados
                    </td>
                  </tr>
                ) : (
                  filtrados.map((u) => (
                    <tr key={u.idUsuario} className="border-t border-border/70">
                      <td className="px-4 py-3">
                        <div className="font-medium">{nombreCompleto(u)}</div>
                        <div className="text-xs text-muted-foreground">@{u.username}</div>
                      </td>
                      <td className="px-4 py-3 capitalize">{u.rol?.nombre ?? "—"}</td>
                      <td className="px-4 py-3">{u.ci}</td>
                      <td className="px-4 py-3">
                        {u.cambioPswd ? (
                          <Badge variant="warning">Cambio pendiente</Badge>
                        ) : (
                          <Badge variant="success">Al día</Badge>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <Button
                            type="button"
                            size="sm"
                            variant="secondary"
                            onClick={() => abrirEditar(u)}
                          >
                            <Pencil className="size-3.5" />
                            Editar
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => setConfirmReset(u)}
                          >
                            <KeyRound className="size-3.5" />
                            Reset
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <UsuarioFormModal
        open={modalAbierto}
        modo={modo}
        tipoInicial={tipoDeUsuario(seleccionado)}
        usuario={seleccionado}
        loading={guardando}
        onClose={() => setModalAbierto(false)}
        onSubmit={guardar}
      />

      <ConfirmDialog
        open={!!confirmReset}
        title="Resetear contraseña"
        description={`¿Generar una contraseña temporal para ${confirmReset ? nombreCompleto(confirmReset) : ""}?`}
        confirmLabel="Resetear"
        loading={reseteando}
        onConfirm={() => void confirmarReset()}
        onCancel={() => setConfirmReset(null)}
      />

      <ResetPasswordModal
        open={!!passwordTemporal}
        passwordTemporal={passwordTemporal}
        onClose={() => setPasswordTemporal(null)}
      />
    </div>
  );
}