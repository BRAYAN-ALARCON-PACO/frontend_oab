"use client";

import { ImagePlus, Sparkles } from "lucide-react";
import Image from "next/image";
import type { FormEvent, ReactNode } from "react";
import { useCallback, useEffect, useState } from "react";
import { useCargarDatos } from "@/hooks/use-cargar-datos";
import { avisos } from "@/lib/avisos";

import { Aviso } from "@/components/shared/aviso";
import { Campo } from "@/components/shared/campo";
import { FormActions } from "@/components/shared/form-actions";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useEnvio } from "@/hooks/use-envio";
import { crearAnuncioFormSchema } from "@/schemas/admin-anuncio-form.schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { API_ROUTES } from "@/constants/api";
import { mensajeDesdeApi } from "@/lib/api-error";
import { urlBackendArchivo } from "@/lib/url-backend-archivo";
import { fetchAdminContexto } from "@/services/admin.service";
import { api } from "@/services/api";
import {
  imagenService,
  validarArchivoEvidencia,
} from "@/services/imagen.service";
import { useAdminStore } from "@/stores/admin.store";

type Anuncio = {
  idAnuncio: number;
  titulo: string;
  descripcion: string;
  fecha: string;
  hora: string;
  idNivel: number;
  urlImagen?: string | null;
  nivel?: { nombre: string };
};

export function AdminComunicacionPanel() {
  const idNivel = useAdminStore((s) => s.idNivel);
  const [anuncios, setAnuncios] = useState<Anuncio[]>([]);
  const [niveles, setNiveles] = useState<{ idNivel: number; nombre: string }[]>(
    [],
  );
  const [subiendo, setSubiendo] = useState(false);
  const [form, setForm] = useState({
    titulo: "",
    descripcion: "",
    fecha: new Date().toISOString().slice(0, 10),
    hora: "08:00:00",
    idsNivel: [] as number[],
    urlImagen: null as string | null,
  });
  const [eliminar, setEliminar] = useState<Anuncio | null>(null);
  const [errorForm, setErrorForm] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    try {
      const ctx = await fetchAdminContexto();
      setNiveles(ctx.niveles.map((n) => ({ idNivel: n.idNivel, nombre: n.nombre })));
      const { data } = await api.get<
        Anuncio[] | { items: Anuncio[] }
      >(`${API_ROUTES.anuncio.list}?periodo=proximos&limit=100`);
      setAnuncios(Array.isArray(data) ? data : data.items);
    } catch (e) {
      avisos.error(mensajeDesdeApi(e));
    }
  }, []);

  useCargarDatos(cargar, [cargar]);

  useEffect(() => {
    if (idNivel == null) return;
    const timer = window.setTimeout(() => {
      setForm((f) => ({
        ...f,
        idsNivel: f.idsNivel.length ? f.idsNivel : [idNivel],
      }));
    }, 0);
    return () => window.clearTimeout(timer);
  }, [idNivel]);

  const onArchivo = async (file: File | null) => {
    if (!file) return;
    const err = validarArchivoEvidencia(file);
    if (err) {
      avisos.error(err);
      return;
    }
    setSubiendo(true);
    try {
      const res = await imagenService.subirAnuncio(file);
      setForm((f) => ({ ...f, urlImagen: res.urlImagen }));
      avisos.exito("Imagen cargada");
    } catch (e) {
      avisos.error(mensajeDesdeApi(e));
    } finally {
      setSubiendo(false);
    }
  };

  const publicarAnuncio = async () => {
    const parsed = crearAnuncioFormSchema.safeParse(form);
    if (!parsed.success) {
      setErrorForm(parsed.error.issues[0]?.message ?? "Revise los campos del aviso");
      throw new Error("validation");
    }
    await api.post(API_ROUTES.anuncio.list, {
      titulo: parsed.data.titulo,
      descripcion: parsed.data.descripcion,
      fecha: parsed.data.fecha,
      hora: parsed.data.hora,
      idsNivel: parsed.data.idsNivel,
      urlImagen: parsed.data.urlImagen ?? undefined,
    });
    avisos.exito("Anuncio publicado");
    setForm((f) => ({
      ...f,
      titulo: "",
      descripcion: "",
      urlImagen: null,
    }));
    await cargar();
  };

  const { enviar, enviando, error, limpiarError } = useEnvio(publicarAnuncio);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorForm(null);
    limpiarError();
    void enviar().catch((err) => {
      if (err instanceof Error && err.message === "validation") return;
      setErrorForm(mensajeDesdeApi(err));
    });
  };

  const confirmarEliminar = async () => {
    if (!eliminar) return;
    try {
      await api.delete(API_ROUTES.anuncio.byId(eliminar.idAnuncio));
      avisos.exito("Anuncio eliminado");
      setEliminar(null);
      await cargar();
    } catch (e) {
      avisos.error(mensajeDesdeApi(e));
    }
  };

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="Comunicación"
        title="Avisos por nivel"
        subtitle="Imagen opcional y publicación por uno o más niveles"
        badge={
          <span className="inline-flex items-center gap-1 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-medium text-foreground">
            <Sparkles className="size-3.5 text-violet-500" />
            {anuncios.length} avisos
          </span>
        }
      />

      <Card className="border-border/80 bg-card/95 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-base text-foreground">Nuevo aviso</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
          {errorForm ?? error ? (
            <Aviso
              variante="error"
              descripcion={errorForm ?? error ?? ""}
              className="sm:col-span-2"
            />
          ) : null}
          <Campo etiqueta="Título" requerido className="sm:col-span-2">
            <Input
              value={form.titulo}
              onChange={(e) => setForm({ ...form, titulo: e.target.value })}
            />
          </Campo>
          <div className="sm:col-span-2">
            <p className="mb-2 text-sm font-medium">
              Niveles <span className="text-destructive">*</span>
            </p>
            <div className="flex flex-wrap gap-2">
            {niveles.map((n) => {
              const marcado = form.idsNivel.includes(n.idNivel);
              return (
                <label
                  key={n.idNivel}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm"
                >
                  <input
                    type="checkbox"
                    checked={marcado}
                    onChange={() => {
                      setForm((f) => ({
                        ...f,
                        idsNivel: marcado
                          ? f.idsNivel.filter((id) => id !== n.idNivel)
                          : [...f.idsNivel, n.idNivel],
                      }));
                    }}
                  />
                  {n.nombre}
                </label>
              );
            })}
            </div>
          </div>
          <Campo etiqueta="Fecha" requerido>
            <Input
              type="date"
              value={form.fecha}
              onChange={(e) => setForm({ ...form, fecha: e.target.value })}
            />
          </Campo>
          <Campo etiqueta="Hora" requerido>
            <Input
              type="time"
              value={form.hora.slice(0, 5)}
              onChange={(e) =>
                setForm({ ...form, hora: `${e.target.value}:00` })
              }
            />
          </Campo>
          <Campo etiqueta="Descripción" requerido className="sm:col-span-2">
            <Textarea
              value={form.descripcion}
              onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
            />
          </Campo>
          <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-border px-4 py-2 text-sm text-foreground hover:bg-muted/50">
              <ImagePlus className="size-4 text-muted-foreground" />
              {subiendo ? "Subiendo…" : "Agregar imagen"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="sr-only"
                disabled={subiendo}
                onChange={(e) =>
                  void onArchivo(e.target.files?.[0] ?? null)
                }
              />
            </label>
            {form.urlImagen ? (
              <div className="relative h-16 w-24 overflow-hidden rounded-lg border border-border">
                <Image
                  src={urlBackendArchivo(form.urlImagen)}
                  alt="Vista previa"
                  fill
                  className="object-cover"
                  unoptimized
                />
              </div>
            ) : null}
            <FormActions
              className="ml-auto sm:flex-1 sm:justify-end"
              principal={
                <Button type="submit" loading={enviando} loadingText="Publicando…">
                  Publicar
                </Button>
              }
            />
          </div>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {anuncios.map((a) => (
          <AnuncioCard key={a.idAnuncio}>
            <AnuncioCardBody a={a} onDelete={() => setEliminar(a)} />
          </AnuncioCard>
        ))}
      </div>

      <ConfirmDialog
        open={!!eliminar}
        title="Eliminar anuncio"
        description={`¿Eliminar «${eliminar?.titulo ?? ""}»? Esta acción no se puede deshacer.`}
        variante="destructiva"
        confirmLabel="Eliminar"
        onConfirm={() => void confirmarEliminar()}
        onCancel={() => setEliminar(null)}
      />
    </div>
  );
}

function AnuncioCard({ children }: { children: ReactNode }) {
  return (
    <div className="glass-card glow-border overflow-hidden rounded-2xl border border-border/60 bg-card/90">
      {children}
    </div>
  );
}

function AnuncioCardBody({
  a,
  onDelete,
}: {
  a: Anuncio;
  onDelete: () => void;
}) {
  return (
    <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
      {a.urlImagen ? (
        <div className="relative h-24 w-full shrink-0 overflow-hidden rounded-xl border border-border sm:h-20 sm:w-32">
          <Image
            src={urlBackendArchivo(a.urlImagen)}
            alt=""
            fill
            className="object-cover"
            unoptimized
          />
        </div>
      ) : null}
      <div className="min-w-0 flex-1">
        <p className="font-medium text-foreground">{a.titulo}</p>
        <p className="text-sm text-muted-foreground line-clamp-2">{a.descripcion}</p>
        <p className="text-xs text-muted-foreground">
          {a.fecha} · {a.nivel?.nombre ?? `Nivel ${a.idNivel}`}
        </p>
      </div>
      <Button type="button" size="sm" variant="ghost" onClick={onDelete}>
        Eliminar
      </Button>
    </div>
  );
}