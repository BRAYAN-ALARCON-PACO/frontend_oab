"use client";

import { KeyRound, Pencil, Plus } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useCargarDatos } from "@/hooks/use-cargar-datos";
import { avisos } from "@/lib/avisos";

import {
  ReferenciaDestacadaSuspense,
  useReferenciaDestacada,
} from "@/features/notificacion/lib/referencia-destacada";

import { ResetPasswordModal } from "@/features/admin/usuarios/reset-password-modal";
import { UsuarioFormModal } from "@/features/admin/usuarios/usuario-form-modal";
import { BadgeEstado } from "@/components/shared/badge-estado";
import {
  DataTable,
  type ColumnaTabla,
  type AccionTabla,
} from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { PaginaAjustada } from "@/components/shared/pagina-ajustada";
import { TablaToolbar } from "@/components/shared/tabla-toolbar";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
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
  const [errorCarga, setErrorCarga] = useState<string | null>(null);
  const [filtroRol, setFiltroRol] = useState<FiltroRol>("todos");
  const [busqueda, setBusqueda] = useState(
    () => searchParams.get("q") ?? "",
  );
  const [modalAbierto, setModalAbierto] = useState(false);
  const [modo, setModo] = useState<"crear" | "editar">("crear");
  const [seleccionado, setSeleccionado] = useState<UsuarioPublico | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [errorFormUsuario, setErrorFormUsuario] = useState<string | null>(null);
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
    setErrorCarga(null);
    try {
      const data = await usuarioService.listar();
      setUsuarios(data);
    } catch (error) {
      const msg = mensajeDesdeAxios(error);
      setErrorCarga(msg);
      avisos.error(msg);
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

  const hayFiltros =
    Boolean(busqueda.trim()) || filtroEfectivo !== "todos";

  const resetPaginaKey = `${filtroEfectivo}|${busqueda}`;

  const columnas = useMemo((): ColumnaTabla<UsuarioPublico>[] => {
    return [
      {
        id: "usuario",
        encabezado: "Usuario",
        principal: true,
        ordenable: true,
        valorOrden: (u) => nombreCompleto(u),
        celda: (u) => (
          <>
            <div className="font-medium">{nombreCompleto(u)}</div>
            <div className="text-xs text-muted-foreground">@{u.username}</div>
          </>
        ),
      },
      {
        id: "rol",
        encabezado: "Rol",
        ordenable: true,
        valorOrden: (u) => u.rol?.nombre ?? "",
        celda: (u) => {
          const rol = normalizarNombreRol(u.rol?.nombre ?? null);
          const label =
            ROLES_OPCIONES.find((o) => o.value === rol)?.label ??
            u.rol?.nombre ??
            "—";
          return label;
        },
      },
      {
        id: "ci",
        encabezado: "CI",
        ordenable: true,
        valorOrden: (u) => u.ci,
        celda: (u) => u.ci,
      },
      {
        id: "estado",
        encabezado: "Estado",
        ordenable: true,
        valorOrden: (u) => (u.estado ?? u.activo) !== false,
        celda: (u) => (
          <div className="space-y-1">
            <BadgeEstado
              tipo="usuario"
              valor={(u.estado ?? u.activo) !== false}
            />
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="h-7 px-2 text-xs"
              disabled={
                u.idUsuario === sesionId && (u.estado ?? u.activo) !== false
              }
              onClick={() =>
                setConfirmActivo({
                  usuario: u,
                  activo: (u.estado ?? u.activo) === false,
                })
              }
            >
              {(u.estado ?? u.activo) !== false ? "Deshabilitar" : "Habilitar"}
            </Button>
          </div>
        ),
      },
      {
        id: "contrasena",
        encabezado: "Contraseña",
        ordenable: true,
        valorOrden: (u) => u.cambioPswd,
        celda: (u) => (
          <BadgeEstado tipo="contrasena" valor={u.cambioPswd} />
        ),
      },
    ];
  }, [sesionId]);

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
    setErrorFormUsuario(null);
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
        avisos.exito("Usuario creado");
      } else if (seleccionado) {
        await actualizarUsuarioPorRol(seleccionado, tipo, values);
        avisos.exito("Usuario actualizado");
      }
      setModalAbierto(false);
      await cargar();
    } catch (error) {
      setErrorFormUsuario(mensajeDesdeAxios(error));
    } finally {
      setGuardando(false);
    }
  };

  const confirmarActivo = async () => {
    if (!confirmActivo) return;
    if (confirmActivo.usuario.idUsuario === sesionId && !confirmActivo.activo) {
      avisos.error("No puedes desactivar tu propia cuenta");
      setConfirmActivo(null);
      return;
    }
    setCambiandoActivo(true);
    try {
      await usuarioService.actualizarEstado(
        confirmActivo.usuario.idUsuario,
        confirmActivo.activo,
      );
      avisos.exito(
        confirmActivo.activo ? "Usuario habilitado" : "Usuario deshabilitado",
      );
      setConfirmActivo(null);
      await cargar();
    } catch (error) {
      avisos.error(mensajeDesdeAxios(error));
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
      avisos.exito(res.message);
      setConfirmReset(null);
      await cargar();
    } catch (error) {
      avisos.error(mensajeDesdeAxios(error));
    } finally {
      setReseteando(false);
    }
  };

  return (
    <>
      <PaginaAjustada>
        <PageHeader
          className="shrink-0"
          titulo="Usuarios"
          subtitulo="Alta vía registro, edición transaccional por rol y reseteo de contraseña."
          acciones={
            <Button type="button" onClick={abrirCrear}>
              <Plus className="size-4" />
              Nuevo usuario
            </Button>
          }
        />
        <DataTable
          ajustada
          className="min-h-0 flex-1 flex flex-col"
            columnas={columnas}
            datos={filtrados}
            clave={(u) => u.idUsuario}
            cargando={loading}
            error={errorCarga}
            onReintentar={() => void cargar()}
            etiquetaFilas="usuarios"
            resetPaginaKey={resetPaginaKey}
            referenciaId={ref}
            referenciaGetId={(u) => u.idUsuario}
            referenciaCargado={!loading}
            onReferenciaLimpiar={limpiar}
            filaProps={(u) => ({ "data-ref-id": String(u.idUsuario) })}
            vacio={{
              titulo: hayFiltros ? "Sin resultados" : "Sin usuarios",
              descripcion: hayFiltros
                ? "Prueba otra búsqueda o quita filtros."
                : "Crea el primer usuario con el botón de arriba.",
              hayFiltrosActivos: hayFiltros,
              onLimpiarFiltros: () => {
                setBusqueda("");
                setFiltroRol("todos");
              },
            }}
            acciones={(): AccionTabla<UsuarioPublico>[] => [
              {
                id: "editar",
                etiqueta: "Editar",
                icono: Pencil,
                onClick: abrirEditar,
              },
              {
                id: "reset",
                etiqueta: "Reset",
                icono: KeyRound,
                onClick: setConfirmReset,
              },
            ]}
            toolbar={
              <TablaToolbar
                busqueda={busqueda}
                onBusquedaChange={setBusqueda}
                placeholderBusqueda="Buscar por nombre, username, CI o RUDE…"
                selectFiltro={{
                  id: "filtro-rol-usuarios",
                  label: "Rol",
                  value: filtroEfectivo,
                  onChange: (v) => setFiltroRol(v as FiltroRol),
                  options: [
                    { value: "todos", label: "Todos los roles" },
                    ...ROLES_OPCIONES.map((op) => ({
                      value: op.value,
                      label: op.label,
                    })),
                  ],
                }}
                totalResultados={filtrados.length}
                chips={
                  filtroEfectivo !== "todos"
                    ? [
                        {
                          id: "rol",
                          etiqueta: `Rol: ${
                            ROLES_OPCIONES.find((o) => o.value === filtroEfectivo)
                              ?.label ?? filtroEfectivo
                          }`,
                        },
                      ]
                    : []
                }
                onLimpiarFiltros={
                  hayFiltros
                    ? () => {
                        setBusqueda("");
                        setFiltroRol("todos");
                      }
                    : undefined
                }
              />
            }
          />
      </PaginaAjustada>

      <UsuarioFormModal
        key={`${modalAbierto}-${modo}-${seleccionado?.idUsuario ?? 0}`}
        open={modalAbierto}
        modo={modo}
        tipoInicial={tipoDeUsuario(seleccionado)}
        usuario={seleccionado}
        loading={guardando}
        errorServidor={errorFormUsuario}
        onClose={() => {
          setModalAbierto(false);
          setErrorFormUsuario(null);
        }}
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
        variante={confirmActivo?.activo ? "normal" : "destructiva"}
        loading={cambiandoActivo}
        onConfirm={() => void confirmarActivo()}
        onCancel={() => setConfirmActivo(null)}
      />

      <ConfirmDialog
        open={!!confirmReset}
        title="Resetear contraseña"
        description={`¿Generar una contraseña temporal para ${confirmReset ? nombreCompleto(confirmReset) : ""}?`}
        confirmLabel="Resetear"
        variante="destructiva"
        loading={reseteando}
        onConfirm={() => void confirmarReset()}
        onCancel={() => setConfirmReset(null)}
      />

      <ResetPasswordModal
        open={!!passwordTemporal}
        passwordTemporal={passwordTemporal}
        onClose={() => setPasswordTemporal(null)}
      />
    </>
  );
}