"use client";

import { ShieldCheck, ShieldX, Sparkles } from "lucide-react";
import Image from "next/image";
import { useCallback, useMemo, useState } from "react";
import { useCargarDatos } from "@/hooks/use-cargar-datos";
import toast from "react-hot-toast";

import { SectionHeader } from "@/components/shared/SectionHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { API_ROUTES } from "@/constants/api";
import { mensajeDesdeApi } from "@/lib/api-error";
import { urlBackendArchivo } from "@/lib/url-backend-archivo";
import { api } from "@/services/api";
import { cn } from "@/lib/utils";
import {
  AvisoReferenciaAusente,
  avisoReferenciaAusenteVisible,
  propsReferencia,
  ReferenciaDestacadaSuspense,
  useDestacarReferencia,
  useReferenciaDestacada,
} from "@/features/notificacion/lib/referencia-destacada";

type PermisoRow = {
  idPermiso: number;
  motivo: string;
  urlEvidencia: string;
  fechaInicio: string;
  fechaFin: string;
  estado: string;
  tutor?: {
    usuario?: {
      nombre: string;
      paterno: string;
      materno: string | null;
      username: string;
    };
  };
  administrador?: unknown;
};

function labelEstado(estado: string) {
  switch (estado) {
    case "PENDIENTE":
      return { text: "Pendiente", variant: "warning" as const };
    case "APROBADO":
      return { text: "Aprobado", variant: "success" as const };
    case "RECHAZADO":
      return { text: "Rechazado", variant: "muted" as const };
    default:
      return { text: estado, variant: "default" as const };
  }
}

const getIdPermiso = (p: PermisoRow) => p.idPermiso;

export function AdminPermisosPanel() {
  return (
    <ReferenciaDestacadaSuspense>
      <AdminPermisosPanelInner />
    </ReferenciaDestacadaSuspense>
  );
}

function AdminPermisosPanelInner() {
  const { ref, limpiar } = useReferenciaDestacada();
  const [items, setItems] = useState<PermisoRow[]>([]);
  const [listo, setListo] = useState(false);
  const [filtro, setFiltro] = useState<"todos" | "PENDIENTE">("PENDIENTE");
  const [busqueda, setBusqueda] = useState("");
  const [rechazar, setRechazar] = useState<PermisoRow | null>(null);
  const [motivoRechazo, setMotivoRechazo] = useState("");
  const [procesando, setProcesando] = useState(false);

  const cargar = useCallback(async () => {
    setListo(false);
    try {
      const { data } = await api.get<PermisoRow[]>(API_ROUTES.permiso.list);
      setItems(data);
    } catch (e) {
      toast.error(mensajeDesdeApi(e));
    } finally {
      setListo(true);
    }
  }, []);

  useCargarDatos(cargar, [cargar]);

  const filtrados = useMemo(() => {
    return items.filter((p) => {
      if (filtro === "PENDIENTE" && p.estado !== "PENDIENTE") return false;
      const u = p.tutor?.usuario;
      if (!busqueda.trim()) return true;
      const q = busqueda.toLowerCase();
      const nombre = u
        ? [u.paterno, u.materno, u.nombre].filter(Boolean).join(" ")
        : "";
      return (
        p.motivo.toLowerCase().includes(q) ||
        nombre.toLowerCase().includes(q) ||
        (u?.username ?? "").toLowerCase().includes(q)
      );
    });
  }, [busqueda, filtro, items]);

  const pendientes = items.filter((p) => p.estado === "PENDIENTE").length;

  const cargado = listo;
  useDestacarReferencia({
    ref,
    items: filtrados,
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

  const aprobar = async (p: PermisoRow) => {
    setProcesando(true);
    try {
      await api.patch(API_ROUTES.permiso.byId(p.idPermiso), {
        estado: "APROBADO",
      });
      toast.success("Permiso aprobado");
      await cargar();
    } catch (e) {
      toast.error(mensajeDesdeApi(e));
    } finally {
      setProcesando(false);
    }
  };

  const confirmarRechazo = async () => {
    if (!rechazar || !motivoRechazo.trim()) {
      toast.error("Indique el motivo de rechazo");
      return;
    }
    setProcesando(true);
    try {
      await api.patch(API_ROUTES.permiso.byId(rechazar.idPermiso), {
        estado: "RECHAZADO",
        motivoRechazo: motivoRechazo.trim(),
      });
      toast.success("Permiso rechazado");
      setRechazar(null);
      setMotivoRechazo("");
      await cargar();
    } catch (e) {
      toast.error(mensajeDesdeApi(e));
    } finally {
      setProcesando(false);
    }
  };

  return (
    <div className="space-y-8">
      <AvisoReferenciaAusente visible={avisoAusente} onDescartar={limpiar} />
      <SectionHeader
        eyebrow="Dirección y secretaría"
        title="Permisos de asistencia"
        subtitle="Revise evidencias, apruebe o rechace con trazabilidad"
        badge={
          <span className="inline-flex items-center gap-1 rounded-full border border-celeste-500/30 bg-celeste-500/10 px-3 py-1 text-xs font-medium text-foreground">
            <Sparkles className="size-3.5 text-celeste-500" />
            {pendientes} pendientes
          </span>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="glass-card glow-border rounded-2xl p-4">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">
            Pendientes
          </p>
          <p className="font-display text-3xl font-bold tabular-nums text-foreground">
            {pendientes}
          </p>
        </div>
        <div className="glass-card rounded-2xl p-4 sm:col-span-2">
          <div className="flex flex-col gap-3 sm:flex-row">
            <Input
              placeholder="Buscar por tutor o motivo…"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="flex-1"
            />
            <select
              className="h-11 rounded-xl border border-border bg-background px-3 text-sm text-foreground"
              value={filtro}
              onChange={(e) =>
                setFiltro(e.target.value as "todos" | "PENDIENTE")
              }
            >
              <option value="PENDIENTE">Solo pendientes</option>
              <option value="todos">Todos</option>
            </select>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {filtrados.length === 0 ? (
          <p className="text-sm text-muted-foreground">No hay permisos en esta vista.</p>
        ) : (
          filtrados.map((p) => {
            const est = labelEstado(p.estado);
            const u = p.tutor?.usuario;
            return (
              <Card
                key={p.idPermiso}
                {...propsReferencia(p.idPermiso)}
                className={cn(
                  "overflow-hidden border-border/80 bg-card/90 backdrop-blur-sm",
                  p.estado === "PENDIENTE" &&
                    "ring-1 ring-celeste-400/25 dark:ring-celeste-400/40",
                )}
              >
                <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-start">
                  <EvidenciaPreview url={p.urlEvidencia} />
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={est.variant}>{est.text}</Badge>
                      <span className="text-xs text-muted-foreground">
                        {p.fechaInicio} → {p.fechaFin}
                      </span>
                    </div>
                    <p className="font-medium text-foreground">{p.motivo}</p>
                    <p className="text-sm text-muted-foreground">
                      Tutor:{" "}
                      {u
                        ? [u.paterno, u.materno, u.nombre]
                            .filter(Boolean)
                            .join(" ")
                        : "—"}
                      {u?.username ? ` (@${u.username})` : ""}
                    </p>
                    {p.estado === "PENDIENTE" ? (
                      <div className="flex flex-wrap gap-2 pt-2">
                        <Button
                          type="button"
                          size="sm"
                          disabled={procesando}
                          onClick={() => void aprobar(p)}
                        >
                          <ShieldCheck className="size-4" />
                          Aprobar
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          disabled={procesando}
                          onClick={() => {
                            setRechazar(p);
                            setMotivoRechazo("");
                          }}
                        >
                          <ShieldX className="size-4" />
                          Rechazar
                        </Button>
                      </div>
                    ) : null}
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {rechazar ? (
        <Card className="border-rose-500/30 bg-card">
          <CardContent className="space-y-3 p-4">
            <p className="text-sm font-medium text-foreground">
              Rechazar permiso #{rechazar.idPermiso}
            </p>
            <Input
              placeholder="Motivo de rechazo (obligatorio)"
              value={motivoRechazo}
              onChange={(e) => setMotivoRechazo(e.target.value)}
            />
            <div className="flex gap-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setRechazar(null)}
              >
                Cancelar
              </Button>
              <Button
                type="button"
                disabled={procesando}
                onClick={() => void confirmarRechazo()}
              >
                Confirmar rechazo
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}

function EvidenciaPreview({ url }: { url: string }) {
  const src = urlBackendArchivo(url);
  return (
    <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-xl border border-border bg-muted/40 sm:h-24 sm:w-36">
      <Image
        src={src}
        alt="Evidencia del permiso"
        fill
        className="object-cover"
        unoptimized
      />
    </div>
  );
}