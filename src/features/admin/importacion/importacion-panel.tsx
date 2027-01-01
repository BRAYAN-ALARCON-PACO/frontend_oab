"use client";

import { useState } from "react";
import { avisos } from "@/lib/avisos";

import { SectionHeader } from "@/components/shared/SectionHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { API_ROUTES } from "@/constants/api";
import { api } from "@/services/api";
import { mensajeDesdeApi } from "@/lib/api-error";

export function ImportacionPanel() {
  const [archivo, setArchivo] = useState<File | null>(null);
  const [preview, setPreview] = useState<unknown>(null);
  const [importacionId, setImportacionId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const dryRun = async () => {
    if (!archivo) {
      avisos.error("Seleccione un archivo CSV");
      return;
    }
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("archivo", archivo);
      const { data } = await api.post<unknown>(
        API_ROUTES.admin.importacion("estudiantes", true),
        fd,
      );
      setPreview(data);
      if (
        data &&
        typeof data === "object" &&
        "importacionId" in data &&
        typeof (data as { importacionId: string }).importacionId === "string"
      ) {
        setImportacionId((data as { importacionId: string }).importacionId);
      }
      avisos.exito("Vista previa lista");
    } catch (e) {
      avisos.error(mensajeDesdeApi(e));
    } finally {
      setLoading(false);
    }
  };

  const confirmar = async () => {
    if (!importacionId) return;
    setLoading(true);
    try {
      const { data } = await api.post<unknown>(
        API_ROUTES.admin.importacionConfirmar(importacionId),
      );
      avisos.exito(`Importación confirmada: ${JSON.stringify(data)}`);
    } catch (e) {
      avisos.error(mensajeDesdeApi(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Carga masiva"
        subtitle="CSV de estudiantes (columnas: nombre, paterno, ci, rude, username)"
      />
      <Card>
        <CardContent className="space-y-4 py-6">
          <input
            type="file"
            accept=".csv,text/csv"
            onChange={(e) => setArchivo(e.target.files?.[0] ?? null)}
          />
          <div className="flex gap-2">
            <Button type="button" disabled={loading} onClick={() => void dryRun()}>
              Vista previa
            </Button>
            <Button
              type="button"
              variant="secondary"
              disabled={loading || !importacionId}
              onClick={() => void confirmar()}
            >
              Confirmar importación
            </Button>
          </div>
          {preview ? (
            <pre className="max-h-64 overflow-hidden overflow-x-auto whitespace-pre-wrap break-words rounded-lg bg-muted p-3 text-xs">
              {JSON.stringify(preview, null, 2)}
            </pre>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}