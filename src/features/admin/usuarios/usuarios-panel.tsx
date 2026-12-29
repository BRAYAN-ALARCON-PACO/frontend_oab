"use client";

import { KeyRound, Pencil, Plus } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useCargarDatos } from "@/hooks/use-cargar-datos";
import toast from "react-hot-toast";

import {
  propsReferencia,
  ReferenciaDestacadaSuspense,
  useDestacarReferencia,
  useReferenciaDestacada,
} from "@/features/notificacion/lib/referencia-destacada";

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
import {
  actualizarUsuarioPorRol,
  rolCreateService,
  usuarioService,
} from "@/services/usuario.service";
import type { UsuarioPublico } from "@/types/auth";
import { useAuthStore } from "@/stores/auth.store";

type FiltroRol = "todos" | NombreRol;

export function UsuariosPanel() {
  return (
    <ReferenciaDestacadaSuspense>
      <UsuariosPanelInner />
    </ReferenciaDestacadaSuspense>
  );
}

function UsuariosPanelInner() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const { ref, limpiar } = useReferenciaDestacada();
  const [usuarios, setUsuarios] = useState<UsuarioPublico[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtroRol, setFiltroRol] = useState<FiltroRol>("todos");
  const [busqueda, setBusqueda] = useState(
    () => searchParams.get("q") ?? "",
  );
  const [modalAbierto, setModalAbierto] = useState(false);
  const [modo, setModo] = useState<"crear" | "editar">("crear");
  const [seleccionado, setSeleccionado] = useState<UsuarioPublico | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [confirmReset, setConfirmReset] = useState<UsuarioPublico | null>(null);
  const [reseteando, setReseteando] = useState(false);
  const [passwordTemporal, setPasswordTemporal] = useState<string | null>(null);
  const [confirmActivo, setConfirmActivo] = useState<{
    usuario: UsuarioPublico;
    activo: boolean;
  } | null>(null);
  const [cambiandoActivo, setCambiandoActivo] = useState(false);
  const sesionId = useAuthStore((s) => s.usuario?.idUsuario);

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

  useCargarDatos(cargar, [cargar]);

  useEffect(() => {
    const q = searchParams.get("q");
    if (!q) return;
    const next = new URLSearchParams(searchParams.toString());
    next.delete("q");
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }, [pathname, router, searchParams]);

  const textoBusqueda = busqueda;

  const filtroEfectivo = useMemo((): FiltroRol => {
    if (ref == null || loading) return filtroRol;
    const objetivo = usuarios.find((u) => u.idUsuario === ref);
    if (!objetivo) return filtroRol;
    const rolObj = normalizarNombreRol(objetivo.rol?.nombre ?? null);
    if (filtroRol !== "todos" && rolObj !== filtroRol) return "todos";
    return filtroRol;
  }, [ref, loading, usuarios, filtroRol]);

  const filtrados = useMemo(() => {
    return usuarios.filter((u) => {
      const rol = normalizarNombreRol(u.rol?.nombre ?? null);
      if (filtroEfectivo !== "todos" && rol !== filtroEfectivo) return false;
      return coincideBusquedaUsuario(u, textoBusqueda);
    });
  }, [usuarios, filtroEfectivo, textoBusqueda]);

  useDestacarReferencia({
    ref,
    items: filtrados,
    cargado: !loading,
    getId: (u) => u.idUsuario,
    limpiar,
  });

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
        const crearPorRol = rolCreateService as Record<
          NombreRol,
          (
            body: Record<string, unknown>,
          ) => Promise<{ passwordTemporal?: string }>
        >;
        const resultado = await crearPorRol[tipo](values);
        if (resultado.passwordTemporal) {
          setPasswordTemporal(resultado.passwordTemporal);
        }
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

  const confirmarActivo = async () => {
    if (!confirmActivo) return;
    if (confirmActivo.usuario.idUsuario === sesionId && !confirmActivo.activo) {
      toast.error("No puedes desactivar tu propia cuenta");
      setConfirmActivo(null);
      return;
    }
    setCambiandoActivo(true);
    try {
      await usuarioService.actualizarEstado(
        confirmActivo.usuario.idUsuario,
        confirmActivo.activo,
      );
      toast.success(
        confirmActivo.activo ? "Usuario habilitado" : "Usuario deshabilitado",
      );
      setConfirmActivo(null);
      await cargar();
    } catch (error) {
      toast.error(mensajeDesdeAxios(error));
    } finally {
      setCambiandoActivo(false);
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
              value={filtroEfectivo}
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
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3">Contraseña</th>
                  <th className="px-4 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                      Cargando usuarios…
                    </td>
                  </tr>
                ) : filtrados.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                      Sin resultados
                    </td>
                  </tr>
                ) : (
                  filtrados.map((u) => (
                    <tr
                      key={u.idUsuario}
                      className="border-t border-border/70"
                      {...propsReferencia(u.idUsuario)}
                    >
                      <td className="px-4 py-3">
                        <div className="font-medium">{nombreCompleto(u)}</div>
                        <div className="text-xs text-muted-foreground">@{u.username}</div>
                      </td>
                      <td className="px-4 py-3 capitalize">{u.rol?.nombre ?? "—"}</td>
                      <td className="px-4 py-3">{u.ci}</td>
                      <td className="px-4 py-3">
                        {(u.estado ?? u.activo) !== false ? (
                          <Badge variant="success">Activo</Badge>
                        ) : (
                          <Badge variant="muted">Inactivo</Badge>
                        )}
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          className="mt-1 h-7 px-2 text-xs"
                          disabled={
                            u.idUsuario === sesionId &&
                            (u.estado ?? u.activo) !== false
                          }
                          onClick={() =>
                            setConfirmActivo({
                              usuario: u,
                              activo: (u.estado ?? u.activo) === false,
                            })
                          }
                        >
                          {(u.estado ?? u.activo) !== false
                            ? "Deshabilitar"
                            : "Habilitar"}
                        </Button>
                      </td>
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
        key={`${modalAbierto}-${modo}-${seleccionado?.idUsuario ?? 0}`}
        open={modalAbierto}
        modo={modo}
        tipoInicial={tipoDeUsuario(seleccionado)}
        usuario={seleccionado}
        loading={guardando}
        onClose={() => setModalAbierto(false)}
        onSubmit={guardar}
      />

      <ConfirmDialog
        open={!!confirmActivo}
        title={
          confirmActivo?.activo ? "Habilitar usuario" : "Deshabilitar usuario"
        }
        description={
          confirmActivo
            ? confirmActivo.activo
              ? `¿Habilitar el acceso de ${nombreCompleto(confirmActivo.usuario)}?`
              : `¿Deshabilitar el acceso de ${nombreCompleto(confirmActivo.usuario)}? No podrá iniciar sesión.`
            : ""
        }
        confirmLabel={confirmActivo?.activo ? "Habilitar" : "Deshabilitar"}
        loading={cambiandoActivo}
        onConfirm={() => void confirmarActivo()}
        onCancel={() => setConfirmActivo(null)}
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